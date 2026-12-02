package gtfsclock

import "fmt"

// Permission describes how a rider may board or leave at one scheduled stop.
type Permission string

// The four GTFS pickup_type and drop_off_type values.
const (
	Regular     Permission = "regular"
	Unavailable Permission = "unavailable"
	PhoneAgency Permission = "phone agency"
	AskDriver   Permission = "coordinate with driver"
)

// Access records boarding and alighting separately.
type Access struct {
	Board  Permission
	Alight Permission
}

// StopAccess interprets pickup_type and drop_off_type for a conventional fixed
// stop without a booking window. Pass "" for an omitted optional field. The
// timepoint field describes clock precision and does not affect these permissions.
// The caller selects the trip, service day and stop. Consult any associated
// booking rules before using a conditional stop.
func StopAccess(pickupType, dropOffType string) (Access, error) {
	board, err := permission(pickupType)
	if err != nil {
		return Access{}, fmt.Errorf("pickup_type: %w", err)
	}
	alight, err := permission(dropOffType)
	if err != nil {
		return Access{}, fmt.Errorf("drop_off_type: %w", err)
	}
	return Access{Board: board, Alight: alight}, nil
}

func permission(value string) (Permission, error) {
	switch value {
	case "", "0":
		return Regular, nil
	case "1":
		return Unavailable, nil
	case "2":
		return PhoneAgency, nil
	case "3":
		return AskDriver, nil
	default:
		return "", fmt.Errorf("unknown GTFS permission %q", value)
	}
}
