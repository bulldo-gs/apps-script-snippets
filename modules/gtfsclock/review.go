// Package gtfsclock reviews service-day clocks in a fixed-stop GTFS stop_times.txt.
// It accepts a UTF-8 CSV export, groups by trip_id and sorts numerically by
// stop_sequence. It leaves the input unchanged and never guesses a day rollover.
package gtfsclock

import (
	"bufio"
	"encoding/csv"
	"fmt"
	"io"
	"regexp"
	"sort"
	"strconv"
)

// Finding identifies the original record and the reason an operator should review it.
type Finding struct {
	Sequence int64
	StopID   string
	Reason   string
}

// Trip summarizes one trip. ElapsedSeconds is the difference between the
// first departure and final arrival, or nil when it cannot be established.
type Trip struct {
	TripID         string
	Stops          int
	UntimedStops   int
	ElapsedSeconds *int
	Findings       []Finding
}

type stop struct {
	sequence                          int64
	id, arrival, departure, timepoint string
}

var clockPattern = regexp.MustCompile(`^([0-9]{1,2}):([0-5][0-9]):([0-5][0-9])$`)

func clock(value string) (int, bool) {
	parts := clockPattern.FindStringSubmatch(value)
	if parts == nil {
		return 0, false
	}
	h, _ := strconv.Atoi(parts[1])
	m, _ := strconv.Atoi(parts[2])
	s, _ := strconv.Atoi(parts[3])
	return h*3600 + m*60 + s, true
}

// Review reads just the stop clock fields. Missing structural identifiers and
// malformed CSV return an error. Clock errors remain attached to their trip.
// A blank intermediate stop explicitly marked timepoint=0
// is counted separately; blanks never become midnight or interpolated times.
func Review(input io.Reader) ([]Trip, error) {
	buffer := bufio.NewReader(input)
	if prefix, _ := buffer.Peek(3); string(prefix) == "\uFEFF" {
		_, _ = buffer.Discard(3)
	}
	r := csv.NewReader(buffer)
	header, err := r.Read()
	if err != nil {
		return nil, fmt.Errorf("stop_times header: %w", err)
	}
	index := make(map[string]int)
	for i, key := range header {
		if _, present := index[key]; present {
			return nil, fmt.Errorf("duplicate header %q", key)
		}
		index[key] = i
	}
	for _, key := range []string{"trip_id", "stop_id", "stop_sequence", "arrival_time", "departure_time"} {
		if _, present := index[key]; !present {
			return nil, fmt.Errorf("missing header %q", key)
		}
	}
	trips := make(map[string][]stop)
	for {
		row, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		line, _ := r.FieldPos(0)
		for _, key := range []string{"start_pickup_drop_off_window", "end_pickup_drop_off_window"} {
			if pos, ok := index[key]; ok && row[pos] != "" {
				return nil, fmt.Errorf("line %d: booking windows are outside fixed-stop clock review", line)
			}
		}
		id, place := row[index["trip_id"]], row[index["stop_id"]]
		seq, err := strconv.ParseUint(row[index["stop_sequence"]], 10, 63)
		if err != nil || id == "" || place == "" {
			return nil, fmt.Errorf("line %d: expected trip_id, stop_id and a nonnegative integer stop_sequence", line)
		}
		point := ""
		if pos, ok := index["timepoint"]; ok {
			point = row[pos]
		}
		trips[id] = append(trips[id], stop{
			sequence: int64(seq), id: place, arrival: row[index["arrival_time"]],
			departure: row[index["departure_time"]], timepoint: point,
		})
	}
	ids := make([]string, 0, len(trips))
	for id := range trips {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	result := make([]Trip, 0, len(ids))
	for _, id := range ids {
		result = append(result, reviewTrip(id, trips[id]))
	}
	return result, nil
}

func reviewTrip(id string, stops []stop) Trip {
	sort.SliceStable(stops, func(i, j int) bool { return stops[i].sequence < stops[j].sequence })
	t := Trip{TripID: id, Stops: len(stops)}
	flag := func(s stop, why string) {
		t.Findings = append(t.Findings, Finding{Sequence: s.sequence, StopID: s.id, Reason: why})
	}
	for i, s := range stops {
		if i > 0 && stops[i-1].sequence == s.sequence {
			flag(s, "duplicate stop_sequence")
		}
	}
	if len(t.Findings) > 0 {
		return t
	}
	previous, firstDeparture, lastArrival := -1, -1, -1
	for i, s := range stops {
		if s.timepoint != "" && s.timepoint != "0" && s.timepoint != "1" {
			flag(s, "unrecognized timepoint")
		}
		if s.arrival == "" && s.departure == "" {
			if i == 0 || i == len(stops)-1 || s.timepoint != "0" {
				flag(s, "missing clocks at an endpoint or a stop not marked approximate")
			} else {
				t.UntimedStops++
			}
			continue
		}
		arrival, okA := clock(s.arrival)
		departure, okD := clock(s.departure)
		if !okA || !okD {
			flag(s, "expected two H:MM:SS or HH:MM:SS service-day clocks")
			continue
		}
		if previous >= 0 && arrival < previous {
			flag(s, "arrival precedes the previous timed departure")
		}
		if departure < arrival {
			flag(s, "departure precedes arrival at this stop")
		}
		if i == 0 {
			firstDeparture = departure
		}
		if i == len(stops)-1 {
			lastArrival = arrival
		}
		previous = departure
	}
	if len(stops) > 1 && len(t.Findings) == 0 && firstDeparture >= 0 && lastArrival >= firstDeparture {
		seconds := lastArrival - firstDeparture
		t.ElapsedSeconds = &seconds
	}
	return t
}
