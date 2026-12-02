package gtfsclock_test

import (
	"fmt"
	"strings"

	"github.com/bulldo-gs/apps-script-snippets/modules/gtfsclock"
)

func ExampleReview() {
	// Both trips visit Bridge, and the rows are in spreadsheet order.
	const csv = `trip_id,stop_id,stop_sequence,arrival_time,departure_time
Night,Bridge,20,24:10:00,24:10:00
Early,Bridge,1,0:10:00,0:10:00
Night,Yard,10,23:50:00,23:50:00
Early,Hall,2,0:25:00,0:25:00`
	trips, err := gtfsclock.Review(strings.NewReader(csv))
	if err != nil {
		panic(err)
	}
	for _, trip := range trips {
		if trip.ElapsedSeconds != nil {
			fmt.Printf("%s: %d minutes\n", trip.TripID, *trip.ElapsedSeconds/60)
		}
	}
	// Output:
	// Early: 15 minutes
	// Night: 20 minutes
}

func ExampleStopAccess() {
	// Two trips share Bridge at 08:10. Each row keeps its own permissions.
	stops := []struct{ trip, stop, departure, pickup, dropOff string }{
		{"Local", "Bridge", "08:10:00", "", "0"},
		{"Express", "Bridge", "08:10:00", "1", "0"},
		{"Express", "Junction", "08:14:00", "1", "1"},
		{"Local", "Mill", "08:21:00", "2", "3"},
	}
	for _, row := range stops {
		access, err := gtfsclock.StopAccess(row.pickup, row.dropOff)
		if err != nil {
			panic(err)
		}
		fmt.Printf("%s %s %s: board %s / alight %s\n",
			row.trip, row.stop, row.departure, access.Board, access.Alight)
	}
	// Output:
	// Local Bridge 08:10:00: board regular / alight regular
	// Express Bridge 08:10:00: board unavailable / alight regular
	// Express Junction 08:14:00: board unavailable / alight unavailable
	// Local Mill 08:21:00: board phone agency / alight coordinate with driver
}
