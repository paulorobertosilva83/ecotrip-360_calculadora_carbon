(function (global) {
  "use strict";

  let isSubmitting = false;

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

  function getElement(id) {
    return document.getElementById(id);
  }

  function getCityByInputValue(value) {
    if (
      typeof ROUTES_DATA === "undefined" ||
      !ROUTES_DATA ||
      !Array.isArray(ROUTES_DATA.cities)
    ) {
      return null;
    }

    const normalizedValue = normalizeText(value);
    if (!normalizedValue) {
      return null;
    }

    return ROUTES_DATA.cities.find(function (city) {
      const acceptedNames = [
        city.name,
        city.id,
        `${city.name} (${city.stateCode})`,
        `${city.name} - ${city.state}`,
        `${city.name}, ${city.state}`
      ];

      return acceptedNames.some(function (name) {
        return normalizeText(name) === normalizedValue;
      });
    }) || null;
  }

  function populateCitySuggestions(input) {
    if (!input) {
      return;
    }

    const datalist = getElement("city-suggestions");
    if (!datalist) {
      return;
    }

    datalist.replaceChildren();

    if (
      typeof ROUTES_DATA === "undefined" ||
      !ROUTES_DATA ||
      !Array.isArray(ROUTES_DATA.cities)
    ) {
      return;
    }

    const query = normalizeText(input.value);
    ROUTES_DATA.cities
      .filter(function (city) {
        if (!query) {
          return true;
        }

        return normalizeText(city.name).includes(query) ||
          normalizeText(city.state).includes(query) ||
          normalizeText(city.stateCode).includes(query);
      })
      .slice(0, 15)
      .forEach(function (city) {
        const option = document.createElement("option");
        option.value = `${city.name} (${city.stateCode})`;
        option.label = `${city.name} - ${city.state}`;
        datalist.appendChild(option);
      });
  }

  function getSelectedTransport() {
    const selected = document.querySelector(
      'input[name="transport"]:checked'
    );
    return selected ? selected.value : "";
  }

  function updateDistanceField() {
    const originInput = getElement("origin");
    const destinationInput = getElement("destination");
    const distanceInput = getElement("distance");
    const manualCheckbox = getElement("manual-distance");

    if (!originInput || !destinationInput || !distanceInput || !manualCheckbox) {
      return;
    }

    const origin = getCityByInputValue(originInput.value);
    const destination = getCityByInputValue(destinationInput.value);

    if (!origin || !destination || origin.id === destination.id) {
      distanceInput.value = "";
      distanceInput.readOnly = true;
      manualCheckbox.checked = false;
      manualCheckbox.disabled = true;
      return;
    }

    let registeredDistance = null;
    if (
      global.EcoTripCalculator &&
      typeof global.EcoTripCalculator.findRouteDistance === "function"
    ) {
      try {
        registeredDistance = global.EcoTripCalculator.findRouteDistance(
          origin.name,
          destination.name
        );
      } catch (error) {
        registeredDistance = null;
      }
    }

    if (registeredDistance !== null) {
      distanceInput.value = String(registeredDistance);
      distanceInput.readOnly = true;
      manualCheckbox.checked = false;
      manualCheckbox.disabled = true;
      return;
    }

    manualCheckbox.disabled = false;
    distanceInput.readOnly = !manualCheckbox.checked;
    if (!manualCheckbox.checked) {
      distanceInput.value = "";
    }
  }

  function validateRequiredFields() {
    const originInput = getElement("origin");
    const destinationInput = getElement("destination");
    const distanceInput = getElement("distance");
    const manualCheckbox = getElement("manual-distance");

    if (!originInput || !destinationInput || !distanceInput) {
      return "Elementos necessários do formulário não estão disponíveis.";
    }

    const originText = originInput.value.trim();
    const destinationText = destinationInput.value.trim();
    if (!originText || !destinationText) {
      return "Informe a cidade de origem e a cidade de destino.";
    }

    const origin = getCityByInputValue(originText);
    const destination = getCityByInputValue(destinationText);
    if (!origin) {
      return "Selecione uma cidade de origem válida da lista.";
    }
    if (!destination) {
      return "Selecione uma cidade de destino válida da lista.";
    }
    if (origin.id === destination.id) {
      return "Origem e destino não podem ser iguais. Informe cidades diferentes.";
    }

    if (!getSelectedTransport()) {
      return "Selecione um meio de transporte.";
    }

    let registeredDistance = null;
    if (
      global.EcoTripCalculator &&
      typeof global.EcoTripCalculator.findRouteDistance === "function"
    ) {
      registeredDistance = global.EcoTripCalculator.findRouteDistance(
        origin.name,
        destination.name
      );
    }

    if (
      registeredDistance === null &&
      manualCheckbox &&
      manualCheckbox.checked &&
      String(distanceInput.value).trim() === ""
    ) {
      return "Informe uma distância manual maior que zero.";
    }

    if (
      registeredDistance === null &&
      (!manualCheckbox || !manualCheckbox.checked)
    ) {
      return "Ative a distância manual para esta rota não cadastrada.";
    }

    return null;
  }

  function handleSubmit(event) {
    if (event) {
      event.preventDefault();
    }

    if (isSubmitting) {
      return;
    }

    isSubmitting = true;

    const submitButton = getElement("calculate-emissions");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }

    try {
      if (global.EcoTripUI && typeof global.EcoTripUI.clearResults === "function") {
        global.EcoTripUI.clearResults();
      }

      const validationError = validateRequiredFields();
      if (validationError) {
        if (global.EcoTripUI && typeof global.EcoTripUI.showError === "function") {
          global.EcoTripUI.showError(validationError);
        }
        return;
      }

      if (
        !global.EcoTripCalculator ||
        typeof global.EcoTripCalculator.calculateTrip !== "function" ||
        typeof global.EcoTripCalculator.compareTransports !== "function"
      ) {
        if (global.EcoTripUI && typeof global.EcoTripUI.showError === "function") {
          global.EcoTripUI.showError(
            "O motor de cálculos não está disponível."
          );
        }
        return;
      }

      if (
        !global.EcoTripUI ||
        typeof global.EcoTripUI.renderTripResult !== "function" ||
        typeof global.EcoTripUI.renderComparison !== "function" ||
        typeof global.EcoTripUI.renderCredits !== "function"
      ) {
        if (global.EcoTripUI && typeof global.EcoTripUI.showError === "function") {
          global.EcoTripUI.showError(
            "A interface de resultados não está disponível."
          );
        }
        return;
      }

      const originInput = getElement("origin");
      const destinationInput = getElement("destination");
      const distanceInput = getElement("distance");
      const selectedTransportId = getSelectedTransport();
      const manualDistance =
        getElement("manual-distance") &&
        getElement("manual-distance").checked
          ? distanceInput.value
          : undefined;

      const trip = global.EcoTripCalculator.calculateTrip(
        originInput.value,
        destinationInput.value,
        selectedTransportId,
        manualDistance
      );
      const comparison = global.EcoTripCalculator.compareTransports(
        trip.distanceKm
      );

      global.EcoTripUI.renderTripResult(trip);
      global.EcoTripUI.renderComparison(comparison, selectedTransportId);
      global.EcoTripUI.renderCredits(trip);
    } catch (error) {
      const message =
        error && typeof error.message === "string"
          ? error.message
          : "Não foi possível concluir o cálculo.";
      if (global.EcoTripUI && typeof global.EcoTripUI.showError === "function") {
        global.EcoTripUI.showError(message);
      }
    } finally {
      isSubmitting = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
    }
  }

  function initialize() {
    const form = getElement("trip-form");
    const originInput = getElement("origin");
    const destinationInput = getElement("destination");
    const manualCheckbox = getElement("manual-distance");
    const distanceInput = getElement("distance");

    if (
      typeof ROUTES_DATA === "undefined" ||
      !ROUTES_DATA ||
      !Array.isArray(ROUTES_DATA.cities) ||
      !form ||
      !originInput ||
      !destinationInput ||
      !manualCheckbox ||
      !distanceInput
    ) {
      if (global.EcoTripUI && typeof global.EcoTripUI.showError === "function") {
        global.EcoTripUI.showError(
          "Não foi possível inicializar o formulário da calculadora."
        );
      }
      return;
    }

    form.noValidate = true;

    populateCitySuggestions(originInput);
    populateCitySuggestions(destinationInput);

    [originInput, destinationInput].forEach(function (input) {
      input.addEventListener("input", function () {
        populateCitySuggestions(input);
        updateDistanceField();
      });
      input.addEventListener("change", updateDistanceField);
    });

    manualCheckbox.addEventListener("change", function () {
      if (!distanceInput) {
        return;
      }

      if (manualCheckbox.checked) {
        distanceInput.readOnly = false;
      } else {
        distanceInput.readOnly = true;
      }
      updateDistanceField();
    });

    form.addEventListener("submit", handleSubmit);
    document.querySelectorAll('input[name="transport"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (
          global.EcoTripUI &&
          typeof global.EcoTripUI.clearResults === "function"
        ) {
          global.EcoTripUI.clearResults();
        }
      });
    });

    updateDistanceField();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

  global.EcoTripApp = Object.freeze({
    initialize,
    handleSubmit,
    updateDistanceField,
    populateCitySuggestions,
    getCityByInputValue
  });
})(globalThis);
