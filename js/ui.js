(function (global) {
  "use strict";

  const numberFormat = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 6
  });
  const distanceFormat = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  const creditsFormat = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 6
  });
  const currencyFormat = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const transportNames = Object.freeze({
    bicycle: "Bicicleta",
    car: "Carro",
    bus: "Ônibus",
    truck: "Caminhão"
  });

  function getElement(id) {
    return document.getElementById(id);
  }

  function setText(id, text) {
    const element = getElement(id);
    if (!element) {
      return null;
    }

    element.textContent = String(text);
    return element;
  }

  function isFiniteNonNegative(value) {
    return typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0;
  }

  function formatEmission(value) {
    return `${numberFormat.format(value)} kg de CO₂`;
  }

  function clearComparisonHighlight() {
    ["bicycle", "car", "bus", "truck"].forEach(function (transportId) {
      const valueElement = getElement(`comparison-${transportId}`);
      if (!valueElement) {
        return;
      }

      const row = valueElement.closest("tr");
      if (row) {
        row.removeAttribute("aria-current");
        row.style.removeProperty("background-color");
        row.style.removeProperty("font-weight");
      }
    });
  }

  /**
   * Exibe o resultado principal de uma viagem já calculada pelo motor.
   * @param {Object|null} trip
   * @returns {boolean}
   */
  function renderTripResult(trip) {
    if (
      !trip ||
      !isFiniteNonNegative(trip.distanceKm) &&
      !isFiniteNonNegative(trip.distance) ||
      !isFiniteNonNegative(trip.emissionKg) &&
      !isFiniteNonNegative(trip.emission)
    ) {
      showError("Não foi possível apresentar os dados da viagem.");
      return false;
    }

    const distance = isFiniteNonNegative(trip.distanceKm)
      ? trip.distanceKm
      : trip.distance;
    const emission = isFiniteNonNegative(trip.emissionKg)
      ? trip.emissionKg
      : trip.emission;
    const transportName =
      typeof trip.transportName === "string" && trip.transportName.trim()
        ? trip.transportName
        : transportNames[trip.transportId] || "Não informado";

    const section = getElement("result-section");
    if (!section) {
      return false;
    }

    setText("result-distance", `${distanceFormat.format(distance)} km`);
    setText("result-transport", transportName);
    setText("result-emissions", formatEmission(emission));
    section.hidden = false;
    return true;
  }

  /**
   * Apresenta a comparação pronta fornecida pelo motor.
   * @param {Object|null} comparison
   * @param {string|null} selectedTransportId
   * @returns {boolean}
   */
  function renderComparison(comparison, selectedTransportId) {
    const section = getElement("comparison-section");
    if (!section) {
      return false;
    }

    if (!comparison) {
      section.hidden = true;
      return false;
    }

    clearComparisonHighlight();

    ["bicycle", "car", "bus", "truck"].forEach(function (transportId) {
      const emission = comparison[transportId];
      if (!isFiniteNonNegative(emission)) {
        setText(`comparison-${transportId}`, "Indisponível");
        return;
      }

      setText(`comparison-${transportId}`, numberFormat.format(emission));
    });

    const lowestId =
      typeof comparison.lowestEmissionId === "string"
        ? comparison.lowestEmissionId
        : comparison.lowestEmissionTransport &&
          comparison.lowestEmissionTransport.id;

    ["bicycle", "car", "bus", "truck"].forEach(function (transportId) {
      const valueElement = getElement(`comparison-${transportId}`);
      if (!valueElement) {
        return;
      }

      const row = valueElement.closest("tr");
      if (!row) {
        return;
      }

      if (transportId === selectedTransportId) {
        row.setAttribute("aria-current", "true");
        row.style.backgroundColor = "#c9f4a0";
      }

      if (transportId === lowestId) {
        row.style.fontWeight = "700";
        row.setAttribute(
          "title",
          transportId === selectedTransportId
            ? "Menor emissão e transporte selecionado"
            : "Menor emissão"
        );
      }
    });

    const chartBars = {
      bicycle: document.querySelector(".comparison-section__bar--bicycle"),
      car: document.querySelector(".comparison-section__bar--car"),
      bus: document.querySelector(".comparison-section__bar--bus"),
      truck: document.querySelector(".comparison-section__bar--truck")
    };
    const validValues = ["bicycle", "car", "bus", "truck"]
      .map(function (transportId) {
        return comparison[transportId];
      })
      .filter(isFiniteNonNegative);
    const maximumEmission = validValues.length
      ? Math.max.apply(null, validValues)
      : 0;

    ["bicycle", "car", "bus", "truck"].forEach(function (transportId) {
      const bar = chartBars[transportId];
      const emission = comparison[transportId];
      if (!bar) {
        return;
      }

      const width = maximumEmission > 0 && isFiniteNonNegative(emission)
        ? (emission / maximumEmission) * 100
        : 0;
      bar.style.setProperty("--bar-width", `${width}%`);
    });

    section.hidden = false;
    return true;
  }

  /**
   * Exibe créditos e custo hipotético de compensação.
   * @param {Object|null} trip
   * @returns {boolean}
   */
  function renderCredits(trip) {
    const section = getElement("credits-section");
    if (!section) {
      return false;
    }

    if (!trip) {
      section.hidden = true;
      return false;
    }

    const credits = isFiniteNonNegative(trip.carbonCredits)
      ? trip.carbonCredits
      : trip.credits;
    const cost = isFiniteNonNegative(trip.costEstimate)
      ? trip.costEstimate
      : trip.offsetCost;

    if (
      !isFiniteNonNegative(credits) ||
      !isFiniteNonNegative(cost)
    ) {
      section.hidden = true;
      return false;
    }

    setText(
      "credits-tonnes",
      `${creditsFormat.format(credits)} toneladas de CO₂`
    );
    setText(
      "credits-cost",
      `${currencyFormat.format(cost)} (preço hipotético)`
    );
    section.hidden = false;
    return true;
  }

  /**
   * Apresenta uma mensagem de erro sem usar HTML externo.
   * @param {unknown} message
   * @returns {boolean}
   */
  function showError(message) {
    clearResults();

    const section = getElement("result-section");
    if (!section) {
      return false;
    }

    const text =
      typeof message === "string" && message.trim()
        ? message.trim()
        : "Não foi possível concluir o cálculo.";

    setText("result-distance", "— km");
    setText("result-transport", "—");
    setText("result-emissions", text);
    section.setAttribute("role", "alert");
    section.hidden = false;
    return true;
  }

  /**
   * Oculta e limpa todas as áreas de resultado.
   * @returns {void}
   */
  function clearResults() {
    ["result-section", "comparison-section", "credits-section"].forEach(
      function (id) {
        const section = getElement(id);
        if (section) {
          section.hidden = true;
        }
      }
    );

    setText("result-distance", "— km");
    setText("result-transport", "—");
    setText("result-emissions", "— kg");
    setText("comparison-bicycle", "—");
    setText("comparison-car", "—");
    setText("comparison-bus", "—");
    setText("comparison-truck", "—");
    setText("credits-tonnes", "— toneladas de CO₂");
    setText("credits-cost", "R$ —");

    clearComparisonHighlight();

    document
      .querySelectorAll(
        ".comparison-section__bar--bicycle," +
        ".comparison-section__bar--car," +
        ".comparison-section__bar--bus," +
        ".comparison-section__bar--truck"
      )
      .forEach(function (bar) {
        bar.style.setProperty("--bar-width", "0%");
      });

    const resultSection = getElement("result-section");
    if (resultSection) {
      resultSection.removeAttribute("role");
    }
  }

  global.EcoTripUI = Object.freeze({
    renderTripResult,
    renderComparison,
    renderCredits,
    showError,
    clearResults
  });
})(globalThis);
