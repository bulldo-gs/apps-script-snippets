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
