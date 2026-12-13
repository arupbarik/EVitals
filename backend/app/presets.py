from .schemas import PresetItem

PRESETS = [
    PresetItem(
        id="city_lfp",
        name="Well-Maintained City LFP",
        description="Low mileage city commuter with LFP chemistry and gentle charging habits.",
        request={
            "vehicle_age_years": 3.0,
            "odometer_km": 28000,
            "charge_cycles": 180,
            "battery_chemistry": "LFP",
            "avg_temp_c": 24,
            "dc_fast_charge_pct": 5,
            "factory_rated_range_km": 420,
            "driving_style": "city",
            "ac_usage_pct": 35,
        },
    ),
    PresetItem(
        id="highway_nmc",
        name="Highway Fleet NMC",
        description="High-mileage fleet car with NMC chemistry, highway use, and regular fast charging.",
        request={
            "vehicle_age_years": 6.5,
            "odometer_km": 170000,
            "charge_cycles": 1400,
            "battery_chemistry": "NMC",
            "avg_temp_c": 38,
            "dc_fast_charge_pct": 60,
            "factory_rated_range_km": 520,
            "driving_style": "highway",
            "ac_usage_pct": 70,
        },
    ),
    PresetItem(
        id="hot_fastcharge_suv",
        name="Hot-Climate Heavy Fast-Charged SUV",
        description="Large SUV in a hot climate with heavy DC fast charging and maximum AC use.",
        request={
            "vehicle_age_years": 10.0,
            "odometer_km": 200000,
            "charge_cycles": 2000,
            "battery_chemistry": "NMC",
            "avg_temp_c": 45,
            "dc_fast_charge_pct": 100,
            "factory_rated_range_km": 500,
            "driving_style": "mixed",
            "ac_usage_pct": 90,
        },
    ),
]
