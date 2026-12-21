(function (global) {
  "use strict";

  /**
   * Normaliza texto para busca independente de maiúsculas, minúsculas e acentos.
   * @param {unknown} value
   * @returns {string}
   */
  function normalizeText(value) {
    if (typeof value !== "string") {
      return "";
    }

    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
  }

  /**
   * Valida uma distância em quilômetros.
   * @param {unknown} distanceKm
   * @returns {number}
   */
  function validatePositiveDistance(distanceKm) {
    if (typeof distanceKm === "boolean") {
      throw new RangeError("Informe uma distância válida maior que zero.");
    }

    if (typeof distanceKm !== "number" && typeof distanceKm !== "string") {
      throw new RangeError("Informe uma distância válida maior que zero.");
    }

    if (
      typeof distanceKm === "string" &&
      (
        distanceKm.trim() === "" ||
        !/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(distanceKm.trim())
      )
    ) {
      throw new RangeError("Informe uma distância válida maior que zero.");
    }

    const distance = Number(distanceKm);

    if (!Number.isFinite(distance) || distance <= 0) {
      throw new RangeError("Informe uma distância válida maior que zero.");
    }

    return distance;
  }

  /**
   * Localiza o identificador de uma cidade pelo nome.
   * @param {unknown} cityName
   * @returns {string|null}
   */
  function findCityId(cityName) {
    if (!ROUTES_DATA || !Array.isArray(ROUTES_DATA.cities)) {
      throw new Error("A base de rotas ROUTES_DATA não está disponível.");
    }

    const normalizedInput = normalizeText(cityName);
    if (!normalizedInput) {
      return null;
    }

    const city = ROUTES_DATA.cities.find(function (candidate) {
      const names = [
        candidate.name,
        candidate.id,
        `${candidate.name} (${candidate.stateCode})`,
        `${candidate.name} - ${candidate.state}`,
        `${candidate.name}, ${candidate.state}`
      ];

      return names.some(function (name) {
        return normalizeText(name) === normalizedInput;
      });
    });

    return city ? city.id : null;
  }

  /**
   * Localiza a distância cadastrada entre duas cidades.
   * @param {unknown} origin
   * @param {unknown} destination
   * @returns {number|null} Distância em km ou null quando não houver rota.
   */
  function findRouteDistance(origin, destination) {
    if (!ROUTES_DATA || !Array.isArray(ROUTES_DATA.routes)) {
      throw new Error("A base de rotas ROUTES_DATA não está disponível.");
    }

    const originId = findCityId(origin);
    const destinationId = findCityId(destination);

    if (!originId || !destinationId) {
      return null;
    }

    if (originId === destinationId) {
      return null;
    }

    let route = ROUTES_DATA.routes.find(function (candidate) {
      return (
        candidate.originId === originId &&
        candidate.destinationId === destinationId
      );
    });

    if (!route && ROUTES_DATA.metadata && ROUTES_DATA.metadata.bidirectional) {
      route = ROUTES_DATA.routes.find(function (candidate) {
        return (
          candidate.originId === destinationId &&
          candidate.destinationId === originId
        );
      });
    }

    if (!route) {
      return null;
    }

    const distance = Number(route.distanceKm);
    return Number.isFinite(distance) && distance > 0 ? distance : null;
  }

  /**
   * Resolve a distância de uma viagem: usa a rota cadastrada primeiro e
   * aceita distância manual apenas quando não houver rota cadastrada.
   * @param {unknown} origin
   * @param {unknown} destination
   * @param {unknown} manualDistance
   * @returns {number} Distância em km.
   */
  function resolveDistance(origin, destination, manualDistance) {
    const originId = findCityId(origin);
    const destinationId = findCityId(destination);

    if (originId && destinationId && originId === destinationId) {
      throw new RangeError(
        "Origem e destino não podem ser iguais. Informe cidades diferentes."
      );
    }

    const registeredDistance = findRouteDistance(origin, destination);
    if (registeredDistance !== null) {
      return registeredDistance;
    }

    if (
      manualDistance === undefined ||
      manualDistance === null ||
      String(manualDistance).trim() === ""
    ) {
      throw new RangeError(
        "Rota não cadastrada. Informe uma distância manual maior que zero."
      );
    }

    return validatePositiveDistance(manualDistance);
  }

  /**
   * Retorna os dados cadastrado de um meio de transporte.
   * @param {unknown} transportId
   * @returns {Object}
   */
  function findTransport(transportId) {
    if (
      typeof CONFIG === "undefined" ||
      !CONFIG ||
      !Array.isArray(CONFIG.transports)
    ) {
      throw new Error(
        "A configuração CONFIG.transports não está disponível ou é inválida."
      );
    }

    const normalizedId = normalizeText(transportId);
    const transport = CONFIG.transports.find(function (candidate) {
      return normalizeText(candidate.id) === normalizedId;
    });

    if (!transport) {
      throw new RangeError(
        "Meio de transporte inválido. Use bicycle, car, bus ou truck."
      );
    }

    return transport;
  }

  /**
   * Calcula a emissão de CO₂ de uma viagem.
   * @param {unknown} distanceKm
   * @param {unknown} transportId
   * @returns {number} Emissão em kg de CO₂.
   */
  function calculateEmission(distanceKm, transportId) {
    const distance = validatePositiveDistance(distanceKm);
    const transport = findTransport(transportId);

    if (
      !CONFIG.emissions ||
      !CONFIG.emissions.factorsKgCO2PerKm
    ) {
      throw new Error("Os fatores de emissão não estão disponíveis em CONFIG.");
    }

    const factorKey =
      transport.id === "bicycle" ? "bike" : normalizeText(transport.id);
    const factor = Number(
      CONFIG.emissions.factorsKgCO2PerKm[factorKey]
    );

    if (!Number.isFinite(factor) || factor < 0) {
      throw new Error(
        `Fator de emissão inválido para o transporte "${transportId}".`
      );
    }

    return distance * factor;
  }

  /**
   * Compara as emissões dos quatro meios de transporte para uma distância.
   * @param {unknown} distanceKm
   * @returns {Object} Emissões individuais e meio de menor emissão.
   */
  function compareTransports(distanceKm) {
    const distance = validatePositiveDistance(distanceKm);

    if (
      typeof CONFIG === "undefined" ||
      !CONFIG ||
      !Array.isArray(CONFIG.transports)
    ) {
      throw new Error(
        "A configuração CONFIG.transports não está disponível ou é inválida."
      );
    }

    const expectedIds = ["bicycle", "car", "bus", "truck"];
    const configuredIds = CONFIG.transports.map(function (transport) {
      return transport && typeof transport.id === "string"
        ? normalizeText(transport.id)
        : "";
    });

    expectedIds.forEach(function (expectedId) {
      if (!configuredIds.includes(expectedId)) {
        throw new Error(
          `A configuração CONFIG.transports não contém o transporte "${expectedId}".`
        );
      }
    });

    const emissions = {};
    let lowestEmissionId = null;
    let lowestEmissionKg = Infinity;

    CONFIG.transports.forEach(function (transport) {
      const emissionKg = calculateEmission(distance, transport.id);
      emissions[transport.id] = emissionKg;

      if (emissionKg < lowestEmissionKg) {
        lowestEmissionKg = emissionKg;
        lowestEmissionId = transport.id;
      }
    });

    const lowestTransport = findTransport(lowestEmissionId);

    return {
      bicycle: emissions.bicycle,
      car: emissions.car,
      bus: emissions.bus,
      truck: emissions.truck,
      lowestEmissionId: lowestEmissionId,
      lowestEmission: lowestEmissionId,
      lowestEmissionTransport: {
        id: lowestTransport.id,
        name: lowestTransport.name,
        emissionKg: lowestEmissionKg
      }
    };
  }

  /**
   * Converte uma emissão de quilogramas em toneladas equivalentes.
   * @param {unknown} emissionKg
   * @returns {number} Emissão em toneladas de CO₂.
   */
  function calculateCarbonCredits(emissionKg) {
    const emission =
      typeof emissionKg === "number" ? emissionKg : Number(emissionKg);

    if (!Number.isFinite(emission) || emission < 0) {
      throw new RangeError(
        "Informe uma emissão válida em quilogramas, maior ou igual a zero."
      );
    }

    if (
      !CONFIG ||
      !CONFIG.carbonCredits ||
      !Number.isFinite(Number(CONFIG.carbonCredits.kilogramsPerTonne)) ||
      Number(CONFIG.carbonCredits.kilogramsPerTonne) <= 0
    ) {
      throw new Error(
        "A conversão de quilogramas por tonelada não está configurada."
      );
    }

    return emission / Number(CONFIG.carbonCredits.kilogramsPerTonne);
  }

  /**
   * Estima o custo de compensação da emissão em reais.
   * @param {unknown} emissionKg
   * @returns {number} Custo estimado em reais.
   */
  function calculateOffsetCost(emissionKg) {
    const tonnes = calculateCarbonCredits(emissionKg);

    if (
      !CONFIG ||
      !CONFIG.carbonCredits ||
      !Number.isFinite(
        Number(CONFIG.carbonCredits.hypotheticalPricePerTonneBRL)
      )
    ) {
      throw new Error(
        "O preço hipotético por tonelada não está configurado em CONFIG."
      );
    }

    const pricePerTonne = Number(
      CONFIG.carbonCredits.hypotheticalPricePerTonneBRL
    );

    if (pricePerTonne < 0) {
      throw new Error("O preço configurado por tonelada é inválido.");
    }

    return tonnes * pricePerTonne;
  }

  /**
   * Integra resolução da distância e cálculos da viagem.
   * @param {unknown} origin
   * @param {unknown} destination
   * @param {unknown} transportId
   * @param {unknown} manualDistance
   * @returns {Object} Dados completos da viagem.
   */
  function calculateTrip(
    origin,
    destination,
    transportId,
    manualDistance
  ) {
    const distanceKm = resolveDistance(
      origin,
      destination,
      manualDistance
    );
    const transport = findTransport(transportId);
    const emissionKg = calculateEmission(distanceKm, transport.id);
    const carbonCredits = calculateCarbonCredits(emissionKg);
    const costEstimate = calculateOffsetCost(emissionKg);

    return {
      distanceKm: distanceKm,
      distance: distanceKm,
      transportId: transport.id,
      transportName: transport.name,
      transport: transport,
      emissionKg: emissionKg,
      emission: emissionKg,
      carbonCredits: carbonCredits,
      credits: carbonCredits,
      costEstimate: costEstimate,
      offsetCost: costEstimate
    };
  }

  global.EcoTripCalculator = Object.freeze({
    findRouteDistance: findRouteDistance,
    resolveDistance: resolveDistance,
    calculateEmission: calculateEmission,
    compareTransports: compareTransports,
    calculateCarbonCredits: calculateCarbonCredits,
    calculateOffsetCost: calculateOffsetCost,
    calculateTrip: calculateTrip
  });
})(globalThis);
