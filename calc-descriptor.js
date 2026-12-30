'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nz-at-hop-cap",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NZ",
    "jurisdiction": "NZ-AUK",
    "taxYear": 2026,
    "effectiveFrom": "2026-02-01",
    "effectiveTo": "2027-02-06",
    "reviewDue": "2027-02-01",
    "authority": "Auckland Transport (AT)",
    "officialUrl": "https://at.govt.nz/bus-train-ferry/fares-discounts/bus-and-train-fares",
    "checkedAt": "2026-12-30",
    "timeZone": "Pacific/Auckland",
    "sources": [
      "Auckland Transport Bus & Train Zone Fares effective 1 February 2026 (at.govt.nz/bus-train-ferry/fares-discounts/bus-and-train-fares): Auckland's 9 geographic zones cap bus/train distance fares at 4+ zones. Adult AT HOP / Contactless single fares: 1 Zone NZ$3.00, 2 Zones NZ$4.90, 3 Zones NZ$6.50, 4+ Zones NZ$7.90. Tertiary Student & Child (5–15) AT HOP single fares (40% concession): 1 Zone NZ$1.55, 2 Zones NZ$2.90, 3 Zones NZ$3.90, 4+ Zones NZ$4.75. Community Connect (Community Services Card 50% off) AT HOP single fares: 1 Zone NZ$1.50, 2 Zones NZ$2.45, 3 Zones NZ$3.25, 4+ Zones NZ$3.95.",
      "Auckland Transport Fare Caps (at.govt.nz): AT HOP card NZ$50.00 rolling 7-day fare cap covers AT buses, trains, inner-harbour ferries (Devonport, Bayswater, Birkenhead, Te Onewa Northcote Point), and AT Local. Contactless debit/credit cards and mobile wallets (Apple Pay / Google Pay) charge Adult fares only (no concessions) and apply a NZ$20.00 daily fare cap with no 7-day cap."
    ],
    "exclusions": [
      "Models Auckland AT bus and train zone fares (1 to 4+ zones) under the NZ$50.00 AT HOP rolling 7-day cap vs the NZ$20.00 Contactless daily cap (Adult fares only). Mid-harbour & outer-harbour ferries (e.g., Half Moon Bay, Hobsonville Point, Pine Harbour, Gulf Harbour) and Waiheke Island / Rakino Island commercial ferries (Fullers360) are excluded from both caps. Also excludes CityLink NZ$0.95 bus-only fares, Child (5–15) free weekend/public holiday travel, and SuperGold off-peak free travel."
    ],
    "assumptions": [
      "All monetary values are computed in exact integer New Zealand cents (1 NZD = 100c, BigInt) with HALF_UP rounding for monthly equivalents and effective cost per trip, and CEIL rounding for trips required to reach the NZ$50.00 cap. Weekday travel days (0..5) and weekend travel days (0..2) are bounded to <= 7 days per rolling 7-day window."
    ]
  },
  "ruleSets": [
    {
      "id": "nz-auk-athop-2026",
      "from": "2026-02-01",
      "toExclusive": "2027-02-07",
      "paramsRef": "atHop2026"
    }
  ],
  "format": {
    "currency": "NZD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "fareType",
      "type": "enum",
      "options": [
        "adult",
        "tertiary",
        "community"
      ],
      "default": "adult",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fareZone",
      "type": "enum",
      "options": [
        "zone1",
        "zone2",
        "zone3",
        "zone4_plus"
      ],
      "default": "zone2",
      "privacy": "public",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tripsPerDay",
      "type": "integer",
      "min": "1",
      "max": "6",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "activeWeeksPerYear",
      "type": "integer",
      "min": "1",
      "max": "52",
      "default": "48",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "auckland-2zone-5d",
      "kind": "synthetic",
      "values": {
        "fareType": "adult",
        "fareZone": "zone2",
        "weekdayDays": "5",
        "weekendDays": "1",
        "tripsPerDay": "2",
        "activeWeeksPerYear": "48"
      }
    },
    {
      "id": "outer-4zone-commuter",
      "kind": "synthetic",
      "values": {
        "fareType": "adult",
        "fareZone": "zone4_plus",
        "weekdayDays": "5",
        "weekendDays": "0",
        "tripsPerDay": "2",
        "activeWeeksPerYear": "48"
      }
    },
    {
      "id": "hybrid-3d-bus",
      "kind": "synthetic",
      "values": {
        "fareType": "adult",
        "fareZone": "zone2",
        "weekdayDays": "3",
        "weekendDays": "0",
        "tripsPerDay": "2",
        "activeWeeksPerYear": "48"
      }
    },
    {
      "id": "tertiary-student",
      "kind": "synthetic",
      "values": {
        "fareType": "tertiary",
        "fareZone": "zone2",
        "weekdayDays": "5",
        "weekendDays": "1",
        "tripsPerDay": "2",
        "activeWeeksPerYear": "40"
      }
    }
  ],
  "params": {
    "atHop2026": {
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "minTripsPerDay": "1",
      "maxTripsPerDay": "6",
      "minActiveWeeks": "1",
      "maxActiveWeeks": "52",
      "monthsPerYear": "12",
      "hopWeeklyCapCents": "5000",
      "contactlessDailyCapCents": "2000",
      "zoneFares": {
        "zone1": {
          "adultCents": "300",
          "tertiaryCents": "155",
          "communityCents": "150"
        },
        "zone2": {
          "adultCents": "490",
          "tertiaryCents": "290",
          "communityCents": "245"
        },
        "zone3": {
          "adultCents": "650",
          "tertiaryCents": "390",
          "communityCents": "325"
        },
        "zone4_plus": {
          "adultCents": "790",
          "tertiaryCents": "475",
          "communityCents": "395"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedTripsPerDay",
      "op": "round.clamp",
      "args": [
        "$in.tripsPerDay"
      ],
      "hardMin": "$p.minTripsPerDay",
      "hardMax": "$p.maxTripsPerDay",
      "errorField": "tripsPerDay"
    },
    {
      "id": "checkedActiveWeeks",
      "op": "round.clamp",
      "args": [
        "$in.activeWeeksPerYear"
      ],
      "hardMin": "$p.minActiveWeeks",
      "hardMax": "$p.maxActiveWeeks",
      "errorField": "activeWeeksPerYear"
    },
    {
      "id": "adultSingleCents",
      "op": "lookup.exact",
      "args": [
        "$p.zoneFares",
        "$in.fareZone"
      ],
      "field": "adultCents"
    },
    {
      "id": "tertiarySingleCents",
      "op": "lookup.exact",
      "args": [
        "$p.zoneFares",
        "$in.fareZone"
      ],
      "field": "tertiaryCents"
    },
    {
      "id": "communitySingleCents",
      "op": "lookup.exact",
      "args": [
        "$p.zoneFares",
        "$in.fareZone"
      ],
      "field": "communityCents"
    },
    {
      "id": "isAdult",
      "op": "logic.eq",
      "args": [
        "$in.fareType",
        {
          "literal": "adult"
        }
      ]
    },
    {
      "id": "isTertiary",
      "op": "logic.eq",
      "args": [
        "$in.fareType",
        {
          "literal": "tertiary"
        }
      ]
    },
    {
      "id": "concessionSingleCents",
      "op": "logic.if",
      "args": [
        "$n.isTertiary",
        "$n.tertiarySingleCents",
        "$n.communitySingleCents"
      ]
    },
    {
      "id": "hopSingleCents",
      "op": "logic.if",
      "args": [
        "$n.isAdult",
        "$n.adultSingleCents",
        "$n.concessionSingleCents"
      ]
    },
    {
      "id": "hopWeeklyCapCents",
      "op": "math.add",
      "args": [
        "$p.hopWeeklyCapCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "contactlessDailyCapCents",
      "op": "math.add",
      "args": [
        "$p.contactlessDailyCapCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalDaysPerWeek",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "totalTripsPerWeek",
      "op": "math.mul",
      "args": [
        "$n.totalDaysPerWeek",
        "$n.checkedTripsPerDay"
      ]
    },
    {
      "id": "hopUncappedWeeklyCents",
      "op": "math.mul",
      "args": [
        "$n.totalTripsPerWeek",
        "$n.hopSingleCents"
      ]
    },
    {
      "id": "hopHitsWeeklyCap",
      "op": "logic.gt",
      "args": [
        "$n.hopUncappedWeeklyCents",
        "$n.hopWeeklyCapCents"
      ]
    },
    {
      "id": "hopCappedWeeklyRaw",
      "op": "logic.if",
      "args": [
        "$n.hopHitsWeeklyCap",
        "$n.hopWeeklyCapCents",
        "$n.hopUncappedWeeklyCents"
      ]
    },
    {
      "id": "hopCappedWeeklyCents",
      "op": "math.add",
      "args": [
        "$n.hopCappedWeeklyRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hopCapSavedWeeklyCents",
      "op": "math.sub",
      "args": [
        "$n.hopUncappedWeeklyCents",
        "$n.hopCappedWeeklyCents"
      ]
    },
    {
      "id": "tripsToHitCap",
      "op": "math.divRound",
      "args": [
        "$n.hopWeeklyCapCents",
        "$n.hopSingleCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "contactlessRawDayCents",
      "op": "math.mul",
      "args": [
        "$n.checkedTripsPerDay",
        "$n.adultSingleCents"
      ]
    },
    {
      "id": "contactlessHitsDailyCap",
      "op": "logic.gt",
      "args": [
        "$n.contactlessRawDayCents",
        "$n.contactlessDailyCapCents"
      ]
    },
    {
      "id": "contactlessCappedDayRaw",
      "op": "logic.if",
      "args": [
        "$n.contactlessHitsDailyCap",
        "$n.contactlessDailyCapCents",
        "$n.contactlessRawDayCents"
      ]
    },
    {
      "id": "contactlessCappedDayCents",
      "op": "math.add",
      "args": [
        "$n.contactlessCappedDayRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "contactlessDailyCapSavedDayCents",
      "op": "math.sub",
      "args": [
        "$n.contactlessRawDayCents",
        "$n.contactlessCappedDayCents"
      ]
    },
    {
      "id": "contactlessDailyCapSavedWeeklyCents",
      "op": "math.mul",
      "args": [
        "$n.totalDaysPerWeek",
        "$n.contactlessDailyCapSavedDayCents"
      ]
    },
    {
      "id": "contactlessWeeklyCents",
      "op": "math.mul",
      "args": [
        "$n.totalDaysPerWeek",
        "$n.contactlessCappedDayCents"
      ]
    },
    {
      "id": "hopVsContactlessWeeklyDiffCents",
      "op": "math.sub",
      "args": [
        "$n.contactlessWeeklyCents",
        "$n.hopCappedWeeklyCents"
      ]
    },
    {
      "id": "hopUncappedAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.hopUncappedWeeklyCents",
        "$n.checkedActiveWeeks"
      ]
    },
    {
      "id": "hopCappedAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.hopCappedWeeklyCents",
        "$n.checkedActiveWeeks"
      ]
    },
    {
      "id": "hopCapSavedAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.hopCapSavedWeeklyCents",
        "$n.checkedActiveWeeks"
      ]
    },
    {
      "id": "contactlessAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.contactlessWeeklyCents",
        "$n.checkedActiveWeeks"
      ]
    },
    {
      "id": "hopVsContactlessAnnualDiffCents",
      "op": "math.mul",
      "args": [
        "$n.hopVsContactlessWeeklyDiffCents",
        "$n.checkedActiveWeeks"
      ]
    },
    {
      "id": "hopMonthlyEqCents",
      "op": "math.divRound",
      "args": [
        "$n.hopCappedAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasTrips",
      "op": "logic.gt",
      "args": [
        "$n.totalTripsPerWeek",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeTripsDivisor",
      "op": "logic.if",
      "args": [
        "$n.hasTrips",
        "$n.totalTripsPerWeek",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawEffectivePerTripCents",
      "op": "math.divRound",
      "args": [
        "$n.hopCappedWeeklyCents",
        "$n.safeTripsDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveCostPerTripCents",
      "op": "logic.if",
      "args": [
        "$n.hasTrips",
        "$n.rawEffectivePerTripCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "contactlessCheaper",
      "op": "logic.lt",
      "args": [
        "$n.contactlessWeeklyCents",
        "$n.hopCappedWeeklyCents"
      ]
    },
    {
      "id": "hopCheaperThanContactless",
      "op": "logic.lt",
      "args": [
        "$n.hopCappedWeeklyCents",
        "$n.contactlessWeeklyCents"
      ]
    },
    {
      "id": "concessionOrTieCode",
      "op": "logic.if",
      "args": [
        "$n.hopCheaperThanContactless",
        {
          "int": "2"
        },
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "capOrConcessionCode",
      "op": "logic.if",
      "args": [
        "$n.hopHitsWeeklyCap",
        {
          "int": "1"
        },
        "$n.concessionOrTieCode"
      ]
    },
    {
      "id": "activeVerdictCode",
      "op": "logic.if",
      "args": [
        "$n.contactlessCheaper",
        {
          "int": "3"
        },
        "$n.capOrConcessionCode"
      ]
    },
    {
      "id": "verdictCode",
      "op": "logic.if",
      "args": [
        "$n.hasTrips",
        "$n.activeVerdictCode",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "hopSingleCents",
      "ref": "$n.hopSingleCents",
      "type": "money"
    },
    {
      "id": "adultSingleCents",
      "ref": "$n.adultSingleCents",
      "type": "money"
    },
    {
      "id": "hopWeeklyCapCents",
      "ref": "$n.hopWeeklyCapCents",
      "type": "money"
    },
    {
      "id": "contactlessDailyCapCents",
      "ref": "$n.contactlessDailyCapCents",
      "type": "money"
    },
    {
      "id": "totalDaysPerWeek",
      "ref": "$n.totalDaysPerWeek",
      "type": "integer"
    },
    {
      "id": "totalTripsPerWeek",
      "ref": "$n.totalTripsPerWeek",
      "type": "integer"
    },
    {
      "id": "tripsToHitCap",
      "ref": "$n.tripsToHitCap",
      "type": "integer"
    },
    {
      "id": "hopUncappedWeeklyCents",
      "ref": "$n.hopUncappedWeeklyCents",
      "type": "money"
    },
    {
      "id": "hopCappedWeeklyCents",
      "ref": "$n.hopCappedWeeklyCents",
      "type": "money"
    },
    {
      "id": "hopCapSavedWeeklyCents",
      "ref": "$n.hopCapSavedWeeklyCents",
      "type": "money"
    },
    {
      "id": "contactlessCappedDayCents",
      "ref": "$n.contactlessCappedDayCents",
      "type": "money"
    },
    {
      "id": "contactlessDailyCapSavedWeeklyCents",
      "ref": "$n.contactlessDailyCapSavedWeeklyCents",
      "type": "money"
    },
    {
      "id": "contactlessWeeklyCents",
      "ref": "$n.contactlessWeeklyCents",
      "type": "money"
    },
    {
      "id": "hopVsContactlessWeeklyDiffCents",
      "ref": "$n.hopVsContactlessWeeklyDiffCents",
      "type": "money"
    },
    {
      "id": "activeWeeksPerYear",
      "ref": "$n.checkedActiveWeeks",
      "type": "integer"
    },
    {
      "id": "hopUncappedAnnualCents",
      "ref": "$n.hopUncappedAnnualCents",
      "type": "money"
    },
    {
      "id": "hopCappedAnnualCents",
      "ref": "$n.hopCappedAnnualCents",
      "type": "money"
    },
    {
      "id": "hopCapSavedAnnualCents",
      "ref": "$n.hopCapSavedAnnualCents",
      "type": "money"
    },
    {
      "id": "contactlessAnnualCents",
      "ref": "$n.contactlessAnnualCents",
      "type": "money"
    },
    {
      "id": "hopVsContactlessAnnualDiffCents",
      "ref": "$n.hopVsContactlessAnnualDiffCents",
      "type": "money"
    },
    {
      "id": "hopMonthlyEqCents",
      "ref": "$n.hopMonthlyEqCents",
      "type": "money"
    },
    {
      "id": "effectiveCostPerTripCents",
      "ref": "$n.effectiveCostPerTripCents",
      "type": "money"
    },
    {
      "id": "verdictCode",
      "ref": "$n.verdictCode",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "hopCappedWeeklyCents",
          "hopCappedAnnualCents",
          "hopCapSavedAnnualCents",
          "effectiveCostPerTripCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NZ-ATHOP-01-DEFAULT-2ZONE-5D-SAT",
      "NZ-ATHOP-02-OUTER-4ZONE-COMMUTER",
      "NZ-ATHOP-03-HYBRID-3D-BUS",
      "NZ-ATHOP-04-TERTIARY-STUDENT-CONC",
      "NZ-ATHOP-05-COMMUNITY-CONNECT-50PCT",
      "NZ-ATHOP-06-1ZONE-ADULT-CAP-THRESHOLD",
      "NZ-ATHOP-07-3ZONE-ADULT-5D-CAP-HIT",
      "NZ-ATHOP-08-CONTACTLESS-DAILY-CAP-BEATS-HOP",
      "NZ-ATHOP-09-HEAVY-MULTI-DAY-HOP-BEATS-CONTACTLESS",
      "NZ-ATHOP-10-TERTIARY-4ZONE-HITS-50-CAP",
      "NZ-ATHOP-11-COMMUNITY-4ZONE-UNDER-CAP",
      "NZ-ATHOP-12-ZERO-TRAVEL-DAYS",
      "NZ-ATHOP-13-FULL-7DAY-4ZONE-MAX-SAVINGS",
      "NZ-ATHOP-14-SINGLE-ACTIVE-WEEK-VISITOR"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
