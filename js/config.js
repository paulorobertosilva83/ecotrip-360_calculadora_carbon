(function (global) {
  const emissionFactorUnit = "kg CO₂/km";

  // Simplified educational factors; they are not environmentally certified values.
  const emissionFactorsKgCO2PerKm = Object.freeze({
    bike: 0.0,
    car: 0.12,
    bus: 0.08,
    truck: 0.96
  });

  const transports = Object.freeze([
    Object.freeze({
      id: "bicycle",
      name: "Bicicleta",
      emissionFactor: emissionFactorsKgCO2PerKm.bike,
      emissionFactorUnit
    }),
    Object.freeze({
      id: "car",
      name: "Carro",
      emissionFactor: emissionFactorsKgCO2PerKm.car,
      emissionFactorUnit
    }),
    Object.freeze({
      id: "bus",
      name: "Ônibus",
      emissionFactor: emissionFactorsKgCO2PerKm.bus,
      emissionFactorUnit
    }),
    Object.freeze({
      id: "truck",
      name: "Caminhão",
      emissionFactor: emissionFactorsKgCO2PerKm.truck,
      emissionFactorUnit
    })
  ]);

  const CONFIG = Object.freeze({
    emissions: Object.freeze({
      factorsKgCO2PerKm: emissionFactorsKgCO2PerKm,
      unit: emissionFactorUnit,
      disclaimer: "Fatores didáticos simplificados, sem certificação ambiental."
    }),
    carbonCredits: Object.freeze({
      hypotheticalPricePerTonneBRL: 100,
      kilogramsPerTonne: 1000,
      priceDisclaimer: "Preço hipotético para fins educativos; não representa cotação real."
    }),
    transports
  });

  global.CONFIG = CONFIG;
})(globalThis);
