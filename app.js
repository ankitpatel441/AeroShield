/* ==========================================================================
   AeroShield Dust Control Dashboard Logic
   Calculations & Interactive Features for Raipur-Bhilai Corridor
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- Data Definitions ---
    const moduleDetails = {
        cover: {
            title: "Automated Roll-Top Smart Tarpaulin",
            tag: "TOP CONTAINMENT",
            desc: "An automated electric rolling cover system that completely seals the open cargo container. Eliminates wind shear erosion on the cargo surface during high-speed highway transit.",
            materials: "900 GSM PVC-coated High-Density Polyester (UV-stabilized, tear-resistant, heavy-duty fabric) with aluminum side-locking track rails.",
            efficiency: "99.0%",
            cost: "₹22,000 ($265 USD)",
            tech: "Automated electric tension roller with side rail guides"
        },
        gasket: {
            title: "Triple-Lip Tailgate Compression Seal",
            tag: "MECHANICAL SEALING",
            desc: "Heavy-duty elastomer gaskets fitted around the tailgate perimeter. Prevents fine mineral dust, small particles, and wet slurry leakage through structural gaps and joints.",
            materials: "Steel-core reinforced EPDM (Ethylene Propylene Diene Monomer) rubber compound. Retains elasticity from -40°C to 120°C.",
            efficiency: "98.5%",
            cost: "₹8,000 ($96 USD)",
            tech: "Steel-retained triple-lip compression profile gasket"
        },
        esp: {
            title: "Rear Wake Electrostatic Precipitator (ESP)",
            tag: "ACTIVE FILTRATION",
            desc: "A low-power active filter grid mounted inside the rear airflow channel. Imposes a high-voltage electrostatic charge on escaping fine dust particles, attracting and trapping them on removable collector plates.",
            materials: "Aluminum honeycomb collection plates, tungsten alloy corona discharge wires, PTFE high-voltage insulators.",
            efficiency: "88.0% (PM10) / 78.0% (PM2.5)",
            cost: "₹11,000 ($132 USD)",
            tech: "15kV electrostatic precipitation grid (consumes <150W)"
        },
        aerodynamics: {
            title: "AeroShield Wake Redirector Fairings",
            tag: "AERODYNAMIC OPTIMIZATION",
            desc: "Curved aerodynamic panels mounted to the rear structure. Redirects high-velocity airflow into the low-pressure pocket behind the vehicle, collapsing the dust-suspending vortex wake and reducing drag.",
            materials: "3mm molded Carbon-Fiber Reinforced Polymer (CFRP) panels with anodized aluminum structural brackets.",
            efficiency: "Reduces wake height by 75% (Drag reduction: 8.2%)",
            cost: "₹9,000 ($108 USD)",
            tech: "Curved boundary layer redirector fairings"
        }
    };

    // Cargo properties configuration
    const cargoConfigs = {
        coal: {
            name: "Coal / Slag",
            lossRate: 0.008, // 0.8% weight loss per 100km
            cargoLoad: 25,   // Tons per truck load
            valuePerTon: 6000, // INR
            densityFactor: 1.0
        },
        ironore: {
            name: "Iron Ore",
            lossRate: 0.005, // 0.5% weight loss per 100km
            cargoLoad: 30,   // Tons per truck load
            valuePerTon: 8500, // INR
            densityFactor: 1.4
        },
        cement: {
            name: "Cement / Ash",
            lossRate: 0.012, // 1.2% weight loss per 100km
            cargoLoad: 20,   // Tons per truck load
            valuePerTon: 7000, // INR
            densityFactor: 0.8
        }
    };

    // Constants
    const RETROFIT_TOTAL_COST = 50000; // ₹50,000 total cost per truck
    const DIESEL_COST_LITER = 95;      // ₹95 per liter
    const FUEL_CONSUMPTION_100KM = 35;  // 35 liters/100km baseline
    const DRAG_FUEL_SAVING_PCT = 0.082; // 8.2% fuel saving due to aerodynamics
    const AVG_TRIPS_MONTHLY = 24;      // 24 trips per month per truck
    const TRIP_DISTANCE_KM = 100;      // Raipur-Bhilai round/corridor haul distance (km)

    // --- DOM Elements ---
    const hotspots = document.querySelectorAll('.hotspot');
    const overlays = document.querySelectorAll('.upgrade-overlay');
    const moduleDisplay = document.getElementById('module-display');
    const detailTag = document.getElementById('detail-tag');
    const detailTitle = document.getElementById('detail-title');
    const detailDesc = document.getElementById('detail-desc');
    const detailSpecsGrid = document.getElementById('detail-specs-grid');
    const detailMaterials = document.getElementById('detail-materials');
    const detailEfficiency = document.getElementById('detail-efficiency');
    const detailCost = document.getElementById('detail-cost');
    const detailTech = document.getElementById('detail-tech');

    // Simulator inputs
    const sliderAdoption = document.getElementById('slider-adoption');
    const sliderSpeed = document.getElementById('slider-speed');
    const sliderTrucks = document.getElementById('slider-trucks');
    
    const readoutAdoption = document.getElementById('readout-adoption');
    const readoutSpeed = document.getElementById('readout-speed');
    const readoutTrucks = document.getElementById('readout-trucks');
    
    const fillAdoption = document.getElementById('fill-adoption');
    const fillSpeed = document.getElementById('fill-speed');
    const fillTrucks = document.getElementById('fill-trucks');

    // Simulator outputs
    const simDustPrevented = document.getElementById('sim-dust-prevented');
    const simAqiReduction = document.getElementById('sim-aqi-reduction');
    const simFinancialSaved = document.getElementById('sim-financial-saved');
    const simPayback = document.getElementById('sim-payback');

    // Chart container
    const chartContainer = document.getElementById('dispersion-chart');

    // View toggle buttons and containers
    const btnBlueprint = document.getElementById('btn-blueprint');
    const btn3d = document.getElementById('btn-3d');
    const truckSvg = document.getElementById('truck-svg');
    const truckImageView = document.getElementById('truck-image-view');
    const blueprintInstruction = document.querySelector('.blueprint-instruction');

    if (btnBlueprint && btn3d) {
        btnBlueprint.addEventListener('click', () => {
            btnBlueprint.classList.add('active');
            btn3d.classList.remove('active');
            truckSvg.style.display = 'block';
            blueprintInstruction.style.display = 'flex';
            truckImageView.style.display = 'none';
        });

        btn3d.addEventListener('click', () => {
            btn3d.classList.add('active');
            btnBlueprint.classList.remove('active');
            truckSvg.style.display = 'none';
            blueprintInstruction.style.display = 'none';
            truckImageView.style.display = 'flex';
        });
    }

    // --- Hotspot Interactivity ---
    hotspots.forEach(hotspot => {
        hotspot.addEventListener('click', () => {
            const moduleId = hotspot.getAttribute('data-module');
            
            // Remove active classes
            hotspots.forEach(h => h.classList.remove('active'));
            overlays.forEach(o => o.classList.remove('active'));
            
            // Add active classes to current selection
            hotspot.classList.add('active');
            const overlay = document.getElementById(`visual-${moduleId}`);
            if (overlay) overlay.classList.add('active');

            // Update details panel
            const details = moduleDetails[moduleId];
            detailTag.textContent = details.tag;
            detailTitle.textContent = details.title;
            detailDesc.textContent = details.desc;
            detailMaterials.textContent = details.materials;
            detailEfficiency.textContent = details.efficiency;
            detailCost.textContent = details.cost;
            detailTech.textContent = details.tech;
            
            detailSpecsGrid.style.display = 'grid';
            moduleDisplay.classList.add('highlight');
            
            // Remove highlight effect after animation
            setTimeout(() => {
                moduleDisplay.classList.remove('highlight');
            }, 600);
        });
    });

    // --- Simulator Engine ---
    function getSelectedCargo() {
        const checkedRadio = document.querySelector('input[name="cargo-type"]:checked');
        return cargoConfigs[checkedRadio.value];
    }

    // Dynamic slider fills update
    function updateSliderFill(slider, fillElement) {
        const min = parseFloat(slider.min) || 0;
        const max = parseFloat(slider.max) || 100;
        const val = parseFloat(slider.value);
        const percent = ((val - min) / (max - min)) * 100;
        fillElement.style.width = `${percent}%`;
    }

    function formatNumber(num, decimals = 0) {
        return num.toLocaleString('en-IN', {
            maximumFractionDigits: decimals,
            minimumFractionDigits: decimals
        });
    }

    function runSimulation() {
        const adoption = parseFloat(sliderAdoption.value);
        const speed = parseFloat(sliderSpeed.value);
        const trucks = parseFloat(sliderTrucks.value);
        const cargo = getSelectedCargo();

        // 1. Text readouts update
        readoutAdoption.textContent = `${adoption}%`;
        readoutSpeed.textContent = `${speed} km/h`;
        readoutTrucks.textContent = formatNumber(trucks);

        updateSliderFill(sliderAdoption, fillAdoption);
        updateSliderFill(sliderSpeed, fillSpeed);
        updateSliderFill(sliderTrucks, fillTrucks);

        // 2. Calculations
        // Speed effect: Wind shear erosion scales non-linearly with speed. Base is 60km/h
        const speedFactor = Math.pow(speed / 60, 2.2);

        // Baseline dust loss per truck trip (Tons)
        const baselineLossPerTrip = cargo.cargoLoad * cargo.lossRate * speedFactor;

        // Daily baseline total dust loss for the corridor (Tons)
        const dailyBaselineTotal = baselineLossPerTrip * trucks;

        // Overall technology effectiveness when fully equipped is 94.5%
        const technologyEfficiency = 0.945;

        // Prevented dust (Tons/Day)
        const dustPreventedDaily = dailyBaselineTotal * (adoption / 100) * technologyEfficiency;

        // Ambient air quality (PM10) impact
        // Transport/road dust contributes 29% of Raipur-Bhilai's ambient PM10 (baseline ~185 µg/m³).
        // Max potential PM10 reduction is 29% * 185 = 53.65 µg/m³ (fully adopted).
        const maxTruckPm10Contribution = 185 * 0.29;
        const pm10Reduced = maxTruckPm10Contribution * (adoption / 100) * technologyEfficiency;
        const finalAmbientPm10 = Math.max(60, 185 - pm10Reduced); // Can't fall below national limit easily in simulation

        // Financial savings (Annual Cargo Recovered in INR)
        const savedCargoTonsAnnual = dustPreventedDaily * 365;
        const cargoSavingsINR = savedCargoTonsAnnual * cargo.valuePerTon;

        // Fuel efficiency savings (per upgraded truck per trip)
        // Aerodynamic fairings save 8.2% of diesel consumption
        const dieselSavedPerTrip = (TRIP_DISTANCE_KM / 100) * FUEL_CONSUMPTION_100KM * DRAG_FUEL_SAVING_PCT;
        const fuelSavingsINRPerTrip = dieselSavedPerTrip * DIESEL_COST_LITER;

        // Financial savings per upgraded truck per month
        const cargoSavedPerTruckPerTrip = baselineLossPerTrip * technologyEfficiency;
        const cargoSavedPerTruckPerMonth = cargoSavedPerTruckPerTrip * AVG_TRIPS_MONTHLY;
        const cargoSavingsINRPerMonth = cargoSavedPerTruckPerMonth * cargo.valuePerTon;
        const fuelSavingsINRPerMonth = fuelSavingsINRPerTrip * AVG_TRIPS_MONTHLY;
        
        const totalSavingsPerTruckPerMonth = cargoSavingsINRPerMonth + fuelSavingsINRPerMonth;

        // Payback Period (Months)
        const paybackPeriodMonths = RETROFIT_TOTAL_COST / totalSavingsPerTruckPerMonth;

        // 3. Render Output Metrics
        simDustPrevented.textContent = `${formatNumber(dustPreventedDaily, 1)} t`;
        
        if (adoption === 0) {
            simAqiReduction.textContent = "0 µg/m³";
            simAqiReduction.className = "metric-value highlight-blue";
        } else {
            simAqiReduction.textContent = `-${formatNumber(pm10Reduced, 0)} µg/m³`;
            simAqiReduction.className = "metric-value highlight-blue text-glow-success";
        }
        
        // Dynamic formatting of financial savings
        if (cargoSavingsINR >= 10000000) {
            simFinancialSaved.textContent = `₹${formatNumber(cargoSavingsINR / 10000000, 2)} Cr`;
        } else {
            simFinancialSaved.textContent = `₹${formatNumber(cargoSavingsINR / 100000, 2)} L`;
        }

        if (adoption === 0) {
            simPayback.textContent = "--";
        } else {
            simPayback.textContent = `${formatNumber(paybackPeriodMonths, 1)} Mos`;
        }

        // Live Header Ticker Ambient AQI update
        const tickerAqi = document.querySelector('.location-ticker .ticker-item.live-pulse .value');
        const tickerStatusDot = document.querySelector('.location-ticker .ticker-item.live-pulse .status-dot');
        
        const roundedAqi = Math.round(finalAmbientPm10);
        tickerAqi.textContent = `${roundedAqi} µg/m³`;
        
        if (roundedAqi > 150) {
            tickerAqi.className = "value critical";
            tickerStatusDot.style.backgroundColor = "var(--color-danger)";
        } else if (roundedAqi > 100) {
            tickerAqi.className = "value warning";
            tickerStatusDot.style.backgroundColor = "var(--color-warning)";
            // custom warning class in CSS handles yellow color
            tickerAqi.style.color = "var(--color-warning)";
            tickerAqi.style.textShadow = "0 0 8px var(--color-warning-glow)";
        } else {
            tickerAqi.className = "value healthy";
            tickerStatusDot.style.backgroundColor = "var(--color-success)";
            tickerAqi.style.color = "var(--color-success)";
            tickerAqi.style.textShadow = "0 0 8px var(--color-success-glow)";
        }

        // Update SVG Chart curves
        drawDispersionChart(baselineLossPerTrip, baselineLossPerTrip * (1 - (adoption/100)*technologyEfficiency));
    }

    // --- Custom SVG Chart Drawer ---
    function drawDispersionChart(baselineLossScale, optimizedLossScale) {
        chartContainer.innerHTML = ''; // Clear container

        const width = chartContainer.clientWidth;
        const height = chartContainer.clientHeight;
        const padding = { top: 20, right: 20, bottom: 25, left: 35 };

        // Generate points for baseline and optimized curves
        // X-axis: Distance behind truck (0m to 100m)
        // Y-axis: Particulate concentration (µg/m³)
        
        const baselinePoints = [];
        const optimizedPoints = [];
        const numPoints = 25;

        // Baseline concentration scale factor
        const maxBaselinePm = 450 * (baselineLossScale / 0.2); // scaled based on vehicle settings
        const maxOptimizedPm = maxBaselinePm * (optimizedLossScale / baselineLossScale);

        for (let i = 0; i < numPoints; i++) {
            const dist = (i / (numPoints - 1)) * 100; // 0 to 100 meters
            
            // X coordinate in SVG space
            const x = padding.left + (dist / 100) * (width - padding.left - padding.right);

            // Baseline curve: slow decay due to wake vortex
            // Formula: concentration = max * e^(-dist/30) + 40 (ambient road dust)
            const basePm = maxBaselinePm * Math.exp(-dist / 30) + 50;
            const yBase = height - padding.bottom - ((basePm - 50) / 450) * (height - padding.top - padding.bottom);

            // Optimized curve: rapid drop due to collapsed wake and low initial mass
            // Formula: concentration = max_opt * e^(-dist/10) + 40
            const optPm = maxOptimizedPm * Math.exp(-dist / 10) + 50;
            const yOpt = height - padding.bottom - ((optPm - 50) / 450) * (height - padding.top - padding.bottom);

            // Bound checking for Y coordinates (keep inside graph canvas)
            const yBaseClamped = Math.max(padding.top, Math.min(height - padding.bottom, yBase));
            const yOptClamped = Math.max(padding.top, Math.min(height - padding.bottom, yOpt));

            baselinePoints.push({ x, y: yBaseClamped });
            optimizedPoints.push({ x, y: yOptClamped });
        }

        // Create SVG
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "100%");
        svg.setAttribute("height", "100%");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

        // Draw grid lines (horizontal)
        const gridLines = 3;
        for (let i = 0; i <= gridLines; i++) {
            const yVal = padding.top + (i / gridLines) * (height - padding.top - padding.bottom);
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", padding.left);
            line.setAttribute("y1", yVal);
            line.setAttribute("x2", width - padding.right);
            line.setAttribute("y2", yVal);
            line.setAttribute("stroke", "rgba(255,255,255,0.05)");
            line.setAttribute("stroke-width", "1");
            svg.appendChild(line);

            // Y-axis label (PM concentration)
            const textVal = Math.round(500 - (i / gridLines) * 450);
            const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
            label.setAttribute("x", padding.left - 8);
            label.setAttribute("y", yVal + 4);
            label.setAttribute("text-anchor", "end");
            label.setAttribute("fill", "var(--text-muted)");
            label.setAttribute("font-size", "9px");
            label.setAttribute("font-family", "var(--font-data)");
            label.textContent = textVal;
            svg.appendChild(label);
        }

        // Draw X-axis line & labels
        const xAxisY = height - padding.bottom;
        const xAxisLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        xAxisLine.setAttribute("x1", padding.left);
        xAxisLine.setAttribute("y1", xAxisY);
        xAxisLine.setAttribute("x2", width - padding.right);
        xAxisLine.setAttribute("y2", xAxisY);
        xAxisLine.setAttribute("stroke", "rgba(255,255,255,0.15)");
        xAxisLine.setAttribute("stroke-width", "1");
        svg.appendChild(xAxisLine);

        const xTicks = [0, 25, 50, 75, 100];
        xTicks.forEach(tick => {
            const xVal = padding.left + (tick / 100) * (width - padding.left - padding.right);
            const tickLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
            tickLine.setAttribute("x1", xVal);
            tickLine.setAttribute("y1", xAxisY);
            tickLine.setAttribute("x2", xVal);
            tickLine.setAttribute("y2", xAxisY + 4);
            tickLine.setAttribute("stroke", "rgba(255,255,255,0.15)");
            tickLine.setAttribute("stroke-width", "1");
            svg.appendChild(tickLine);

            const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
            label.setAttribute("x", xVal);
            label.setAttribute("y", xAxisY + 14);
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("fill", "var(--text-muted)");
            label.setAttribute("font-size", "9px");
            label.setAttribute("font-family", "var(--font-data)");
            label.textContent = `${tick}m`;
            svg.appendChild(label);
        });

        // Helper to convert point array to SVG path
        const makePathD = (points) => {
            return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
        };

        // Draw Baseline Curve
        const baselinePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        baselinePath.setAttribute("d", makePathD(baselinePoints));
        baselinePath.setAttribute("fill", "none");
        baselinePath.setAttribute("stroke", "var(--color-danger)");
        baselinePath.setAttribute("stroke-width", "2");
        baselinePath.setAttribute("stroke-linecap", "round");
        svg.appendChild(baselinePath);

        // Draw Optimized Curve
        const optimizedPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        optimizedPath.setAttribute("d", makePathD(optimizedPoints));
        optimizedPath.setAttribute("fill", "none");
        optimizedPath.setAttribute("stroke", "var(--color-success)");
        optimizedPath.setAttribute("stroke-width", "2");
        optimizedPath.setAttribute("stroke-linecap", "round");
        svg.appendChild(optimizedPath);

        chartContainer.appendChild(svg);
    }

    // --- Event Listeners for Controls ---
    sliderAdoption.addEventListener('input', runSimulation);
    sliderSpeed.addEventListener('input', runSimulation);
    sliderTrucks.addEventListener('input', runSimulation);

    const cargoRadios = document.querySelectorAll('input[name="cargo-type"]');
    cargoRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            // Update active state on radio cards
            document.querySelectorAll('.radio-card').forEach(card => {
                card.classList.remove('active');
            });
            const activeCard = document.getElementById(`label-${radio.value}`);
            if (activeCard) activeCard.classList.add('active');
            
            runSimulation();
        });
    });

    // Handle window resize for SVG Chart redraw
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            runSimulation();
        }, 150);
    });

    // --- Initialize Dashboard ---
    runSimulation();
    
    // Simulate click on first hotspot by default to populate upgrade card
    const firstHotspot = document.getElementById('hotspot-cover');
    if (firstHotspot) firstHotspot.click();
});
