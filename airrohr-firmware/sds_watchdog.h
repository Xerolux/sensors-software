#ifndef sds_watchdog_h
#define sds_watchdog_h

#include <stdint.h>

/* Tracks the SDS011 health over the measurement cycles.
* Pure logic without hardware access, so it can be tested on the PC. */
struct SdsWatchdog {
	uint16_t failCycles = 0;     // measurement cycles in a row without a single valid frame
	uint16_t softRecoveries = 0; // soft recoveries since boot

	/* Call once per measurement cycle. Returns true when the serial port and the
	* sensor should be started again (every third failed cycle). */
	bool cycleFinished(bool gotValues)
	{
		if (gotValues)
		{
			failCycles = 0;
			return false;
		}
		++failCycles;
		if (failCycles % 3 == 0)
		{
			++softRecoveries;
			return true;
		}
		return false;
	}

	/* true when the last measurement cycle delivered valid frames */
	bool ok() const { return failCycles == 0; }
};

#endif
