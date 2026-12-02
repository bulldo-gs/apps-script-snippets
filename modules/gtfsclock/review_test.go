package gtfsclock

import (
	"strings"
	"testing"
)

const header = "trip_id,stop_id,stop_sequence,arrival_time,departure_time,timepoint\n"

func TestClocks(t *testing.T) {
	for _, tt := range []struct {
		name, rows string
		seconds    int
		blanks     int
		review     bool
	}{
		{"extended", "A,x,10,23:55:00,23:55:00,1\nA,y,30,24:10:00,24:10:00,1\nA,z,20,,,0", 900, 1, false},
		{"backward", "A,x,1,23:55:00,23:55:00,1\nA,y,2,00:10:00,00:10:00,1", 0, 0, true},
		{"bad minute", "A,x,1,13:60:00,13:60:00,1\nA,y,2,14:02:00,14:02:00,1", 0, 0, true},
		{"last missing", "A,x,1,00:00:00,00:00:00,0\nA,y,2,,,0", 0, 0, true},
		{"known time required", "A,x,1,00:00:00,00:00:00,1\nA,y,2,,,1\nA,z,3,00:01:00,00:01:00,1", 0, 0, true},
		{"duplicate sequence", "A,x,2,24:10:00,24:10:00,1\nA,y,2,24:12:00,24:15:00,1", 0, 0, true},
		{"dwell reversed", "A,x,1,23:55:00,23:54:00,1\nA,y,2,24:12:00,24:15:00,1", 0, 0, true},
		{"zero elapsed", "A,x,1,0:00:00,0:00:00,1\nA,y,2,0:00:00,0:00:00,1", 0, 0, false},
	} {
		t.Run(tt.name, func(t *testing.T) {
			r, e := Review(strings.NewReader(header + tt.rows))
			if e != nil || len(r) != 1 {
				t.Fatalf("trips=%v error=%v", r, e)
			}
			trip := r[0]
			if (len(trip.Findings) > 0) != tt.review || trip.UntimedStops != tt.blanks {
				t.Fatalf("%+v", trip)
			}
			if tt.review {
				if trip.ElapsedSeconds != nil {
					t.Fatal("duration should be unknown")
				}
			} else if trip.ElapsedSeconds == nil || *trip.ElapsedSeconds != tt.seconds {
				t.Fatalf("duration=%v", trip.ElapsedSeconds)
			}
		})
	}
}
func TestStructure(t *testing.T) {
	for _, src := range []string{"nope\n", header + "A,B,-1,2:00:00,2:00:00,1", header + "A,B,bad,2:00:00,2:00:00,1", "trip_id,trip_id\n", "trip_id,stop_id,stop_sequence,arrival_time,departure_time,start_pickup_drop_off_window\nA,x,1,,,8:00:00"} {
		if _, e := Review(strings.NewReader(src)); e == nil {
			t.Error("expected an input error")
		}
	}
	r, e := Review(strings.NewReader("\uFEFF\"trip_id\",stop_id,stop_sequence,arrival_time,departure_time\r\nA,\"Platform, East\",1,0:00:00,0:00:00\r\n"))
	if e != nil || len(r) != 1 || r[0].ElapsedSeconds != nil {
		t.Fatalf("CSV result=%v err=%v", r, e)
	}
}

func TestInvalidStopAccess(t *testing.T) {
	for _, fields := range [][2]string{{"4", "0"}, {"0", "x"}} {
		if result, err := StopAccess(fields[0], fields[1]); err == nil || result != (Access{}) {
			t.Errorf("invalid fields %q returned %+v, %v", fields, result, err)
		}
	}
}
