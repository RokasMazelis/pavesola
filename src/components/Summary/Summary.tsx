import React, { useEffect, useState } from "react";
import { formatPrice } from "../../utils";
import "./Summary.css";
import { Config } from "../App/App";
import { allColours } from "../../data";
import { Skeleton } from "@mui/material";
import {ModelSettings, ModelsStore} from "../../types";

/* ------------------------------------------------------------------
   Types & helpers
-------------------------------------------------------------------*/
interface SummaryProps {
  config: Config;
  types: { label: string, value: string, price: number, modelUrl: string, benefits: string[] }[];
  selectedModel: ModelSettings | undefined;
  totalPrice: number;                          // not used anymore
  individualInquiry: boolean;                  // if true → hide all prices
  setContactInquiry: (payload: string) => void;
  setProductUrl: (payload: string) => void;
}

type PriceState = "priced" | "included" | "individual" | "silent";

type SummaryItem = {
  label: string;
  valueLabel: string;
  price: number | null;
  priceState: PriceState;
  group?: string;
};

function resolvePriceState(
    backendKey: string | null,
    individual: boolean,
    backend: Record<string, number>,
    forceSilent = false
): PriceState {
  if (forceSilent) return "silent";
  if (backendKey && backend[backendKey] !== undefined) return "priced";
  if (individual) return "individual";
  return "included";
}

/* ------------------------------------------------------------------
   Component
-------------------------------------------------------------------*/
const Summary: React.FC<SummaryProps> = ({
                                           config,
                                           types,
    selectedModel,
                                           individualInquiry,
                                           setContactInquiry,
                                           setProductUrl
                                         }) => {


  const [backendPrices, setBackendPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  console.log(process.env.NODE_ENV);
  const baseUrl =
      process.env.NODE_ENV === "development"
          ? "http://localhost:8888"
          : window.location.origin;
  /* -------- fetch PHP breakdown --------------------------------*/
  useEffect(() => {
    const fetchPrices = async () => {
      setLoading(true);
      try {
        const r = await fetch(
            `${baseUrl}/index.php?rest_route=/configurator/v1/create`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                model: config.model,
                model_type: config.model_type,
                config
              })
            }
        );
        const j = await r.json();
        setBackendPrices(j.summary_json || {});
        setProductUrl(j.cart_url || "");
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPrices();
  }, [config]);

  /* -------- helper to translate wall type names ---------------*/
  const translateWallName = (val: string) => {
    if (val === "shutters") return "Langinės";
    if (val === "zip_screener") return "Roletai";
    return val;
  };

  /* -------- build summary array -------------------------------*/
  function buildSummary(cfg: Config): SummaryItem[] {
    const out: SummaryItem[] = [];

    // BASIC silent rows
    const modelType = types?.find(
        (t: { value: string }) => t.value === cfg.model_type
    );
    if (modelType)
      out.push({
        label: "Modelis",
        valueLabel: `${selectedModel?.name} ${modelType.label}`,
        price: null,
        priceState: "silent",
        group: "Pagrindiniai"
      });
    if (cfg.width)
      out.push({
        label: "Plotis",
        valueLabel: `${cfg.width} cm`,
        price: null,
        priceState: "silent",
        group: "Pagrindiniai"
      });
    if (cfg.length)
      out.push({
        label: "Ilgis",
        valueLabel: `${cfg.length} cm`,
        price: null,
        priceState: "silent",
        group: "Pagrindiniai"
      });
    if (cfg.height)
      out.push({
        label: "Aukštis",
        valueLabel: `${cfg.height} cm`,
        price: null,
        priceState: "silent",
        group: "Pagrindiniai"
      });
    // --- catch-all construction fallback (non-carport only) ---
    if (config.model !== "carport" && backendPrices.construction !== undefined) {
      out.push({
        label: "Konstrukcija",
        valueLabel: "",
        price: backendPrices.construction,
        priceState: "priced",
        group: "Pagrindiniai"
      });
      const konstrukcijosClr = allColours.find(c => c.value === cfg.konstrukcijos_color);
      const hasWoodVarnish  = backendPrices.construction_wood_varnish !== undefined;

      out.push({
        label: "— konstrukcijos spalva",
        valueLabel: konstrukcijosClr?.label || "",
        price: hasWoodVarnish
            ? backendPrices.construction_wood_varnish
            : null,
        priceState: hasWoodVarnish
            ? "priced"
            : "included",
        group: "Pagrindiniai"
      });

    }
    if (config.model !== "carport" && cfg.stogo_color) {
      // Show one line for “Stogas” (no price, silent label)
      out.push({
        label: "Stogas",
        valueLabel: "",
        price: null,
        priceState: "silent",
        group: "Stogas"
      });

      // Always show the chosen color. Backend never returns a price for it, so “Įskaičiuota”
      const roofClr = allColours.find(c => c.value === cfg.stogo_color);
      const hasWoodVarnish  = backendPrices.stogo_wood_varnish !== undefined;

      out.push({
        label: "— konstrukcijos spalva",
        valueLabel: roofClr?.label || "",
        price: hasWoodVarnish
            ? backendPrices.stogo_wood_varnish
            : null,
        priceState: hasWoodVarnish
            ? "priced"
            : "included",
        group: "Stogas"
      });
    }
    /* ----- ATRAMINIAI PROFILIAI -------------------------------*/
    if (backendPrices.support_profiles !== undefined) {
      out.push({
        label: "Atraminiai profiliai",
        valueLabel: "",
        price: backendPrices.support_profiles,
        priceState: "priced",
        group: "Pagrindiniai"
      });

      const poleClr = allColours.find(c => c.value === cfg.konstrukcijos_color);
      const varnishKey = "support_profiles_wood_varnish";
      const hasVarnish = backendPrices[varnishKey] !== undefined;

      out.push({
        label: "— konstrukcijos spalva",
        valueLabel: poleClr?.label || "",
        price: hasVarnish ? backendPrices[varnishKey] : null,
        priceState: hasVarnish ? "priced" : "included",
        group: "Pagrindiniai"
      });
    }

    /* ----- ROOF ------------------------------------------------*/
    if (backendPrices.roof_trapezoidal_sheet !== undefined) {
      out.push({
        label: "Stogas (trapecinis)",
        valueLabel: "",
        price: backendPrices.roof_trapezoidal_sheet,
        priceState: "priced",
        group: "Stogas"
      });

      const roofClr = allColours.find(c => c.value === cfg.stogo_color);
      if (roofClr)
        out.push({
          label: "— konstrukcijos spalva",
          valueLabel: roofClr.label,
          price: null,
          priceState: "silent",
          group: "Stogas"
        });
    }
    if (backendPrices.roof_fixed_ceiling_panel !== undefined) {
      out.push({
        label: "Lubų panelės",
        valueLabel: "",
        price: backendPrices.roof_fixed_ceiling_panel,
        priceState: "priced",
        group: "Stogas"
      });
    }

    /* ----- WALLS ----------------------------------------------*/
    Object.entries(cfg.walls || {}).forEach(([wallKey, wallConf]: any) => {
      if (wallConf.value === "roof_panel") return; // skip duplicate

      const span =
          wallKey === "north_wall" || wallKey === "south_wall"
              ? cfg.length
              : cfg.width;
      const backendKey = Object.keys(backendPrices).find(k =>
          k.startsWith(`wall_${wallKey}_${span}`) && !k.includes('wood_varnish')
      );
      const parentIndividual = wallConf.value !== "zip_screener";
      const parentState = resolvePriceState(
          // @ts-ignore
          backendKey,
          parentIndividual,
          backendPrices
      );

      out.push({
        label: `Siena ${span} cm`,
        valueLabel: translateWallName(wallConf.value),
        // @ts-ignore
        price: backendPrices[backendKey] ?? null,
        priceState: parentState,
        group: "Sienos"
      });

      wallConf.colors?.forEach((color: any) => {
        const clrMeta = allColours.find(c => c.value === color.value);
        const partId = color.name.toLowerCase()
            .replace('ė', 'e')    // handles "panelės"
            .replace('š', 's');
        const isWood = color.value === "#9B7C66";
        const varnishKey = isWood
            ? `wall_${wallKey}_${span}_${partId}_wood_varnish`
            : null;

        // @ts-ignore
        const childState = parentIndividual ? "silent" : resolvePriceState(varnishKey, false, backendPrices);
        const childPrice = parentIndividual
            ? null
            : (varnishKey ? backendPrices[varnishKey] : null);


        out.push({
          label: `— ${color.name} spalva`,
          valueLabel: clrMeta?.label || "",
          price: childPrice,
          priceState: childState,
          group: "Sienos"
        });
      });
    });

    /* ----- LIGHTING -------------------------------------------*/
    if (cfg.lighting) {
      const litVal =
          typeof cfg.lighting === "string" ? cfg.lighting : cfg.lighting.value;
      const litOpt = selectedModel?.lighting?.find(
          (l: any) => l.value === litVal
      );
      const isStripCarport = litVal === "lighting:strip_carport";
      const backendKey = isStripCarport ? null : `lighting_${litVal.split(":")[1]}`;
      const mainState = resolvePriceState(
          backendKey,
          isStripCarport,
          backendPrices
      );
      const priceVal = backendKey ? backendPrices[backendKey] ?? null : null;

      out.push({
        label: "Apšvietimas",
        valueLabel: "",
        price: priceVal,
        priceState: mainState,
        group: "Papildomai"
      });
      out.push({
        label: `— ${litOpt?.label || ""}`,
        valueLabel: `${cfg.lighting.count || 1} vnt.`,
        price: null,
        priceState: "silent",
        group: "Papildomai"
      });
    }
    /* ----- IR HEATERS --------------------------------------------*/
    if (cfg.ir_heaters) {
      const irKey = cfg.ir_heaters.split(":")[1];
      const irOpt = selectedModel?.ir_lighting?.find(
          (i: any) => i.value === cfg.ir_heaters
      );
      const backendKey = `ir_lighting_${irKey}`;
      const heaterPrice = backendPrices[backendKey];

      out.push({
        label: "IR Šildytuvai",
        valueLabel: irOpt?.label || "",
        price: heaterPrice ?? null,
        priceState: resolvePriceState(backendKey, false, backendPrices),
        group: "Papildomai"
      });
    }

    /* ----- CAR CHARGING ---------------------------------------*/
    if (cfg.car_charging) {
      const chargerOpt = selectedModel?.car_charging?.find(
          (c: any) => c.value === cfg.car_charging.value
      );
      const st = resolvePriceState("car_charging", false, backendPrices);
      out.push({
        label: "Automobilio įkroviklis",
        valueLabel: "",
        price: backendPrices.car_charging ?? null,
        priceState: st,
        group: "Papildomai"
      });
      if (chargerOpt)
        out.push({
          label: `— ${chargerOpt.label}`,
          valueLabel: `${cfg.car_charging.count} vnt.`,
          price: null,
          priceState: "silent",
          group: "Papildomai"
        });
    }

    /* ----- SOLAR PANEL ----------------------------------------*/
    if (backendPrices.solar_panel !== undefined) {
      const solOpt = selectedModel?.solar_panel?.find(
          (s: any) => s.value === cfg.solar_panel
      );
      out.push({
        label: "Saulės baterijos",
        valueLabel: "",
        price: backendPrices.solar_panel,
        priceState: "priced",
        group: "Papildomai"
      });
      if (solOpt)
        out.push({
          label: `— ${solOpt.label}`,
          valueLabel: "",
          price: null,
          priceState: "silent",
          group: "Papildomai"
        });
    }

    return out;
  }

  const summaryItems = buildSummary(config);


  /* ----- compute total (skip if individualInquiry) ------------*/
  const computedTotal = individualInquiry
      ? 0
      : summaryItems.reduce(
          (acc, it) => (it.priceState === "priced" ? acc + (it.price || 0) : acc),
          0
      );

  /* ----- group for rendering ----------------------------------*/
  const grouped: Record<string, SummaryItem[]> = {};
  summaryItems.forEach(it => {
    const g = it.group || "Pagrindiniai";
    grouped[g] = [...(grouped[g] || []), it];
  });

  /* ----- helper to render price with global switch ------------*/
  const renderPrice = (item: SummaryItem) => {
    if (individualInquiry) return "";
    switch (item.priceState) {
      case "priced":
        return formatPrice(item.price || 0);
      case "included":
        return "Įskaičiuota";
      case "individual":
        return "Kaina pagal atskirą užklausą";
      default:
        return "";
    }
  };

  /* ----- hand off summary payload for e-mail ------------------*/
  useEffect(() => {
    const sections: string[] = [];

    Object.entries(grouped).forEach(([group, items]) => {
      const lines: string[] = [`\n${group}`];
      items.forEach((it) => {
        const line = `• ${it.label}${it.valueLabel ? `: ${it.valueLabel}` : ""}`;
        lines.push(line);
      });
      sections.push(lines.join("\n"));
    });

    const finalText = [
      "Sveiki,\n\nnorėčiau gauti individualų pasiūlymą šiai konfigūracijai:\n\n(Žemiau pateikta informacija sugeneruota automatiškai iš konfiguratoriaus)\n\n—",
      sections.join("\n\n").trim()
    ].join("\n\n");
    setContactInquiry(finalText);
  }, [grouped, setContactInquiry]);

  /* ----------------------------- UI ---------------------------*/
  return (
      <div className="summary">
        {loading ? (
            <>
              <Skeleton variant="text" width={240} height={40} />
              <Skeleton variant="text" width={200} height={20} sx={{ mb: 2 }} />
              <Skeleton variant="text" width={100} height={24} />
              {[...Array(3)].map((_, i) => (
                  <div key={i} style={{ marginBottom: "1rem" }}>
                    <Skeleton variant="text" width={120} />
                    <Skeleton variant="rectangular" width="100%" height={24} />
                    <Skeleton variant="text" width="60%" />
                  </div>
              ))}
              <Skeleton variant="text" width={160} height={30} />
            </>
        ) : (
            <>
              <h1 style={{ textTransform: "capitalize" }}>
                Jūsų {selectedModel?.name} {config.model_type}
              </h1>
              <p className="summary-edd">Numatomas pristatymas: 5-9 savaitės</p>

              <div className="summary-content">
                <p>Suvestinė</p>

                {Object.entries(grouped).map(([grp, items]) => (
                    <React.Fragment key={grp}>
                      <p>{grp}</p>
                      <ul>
                        {items.map((it, idx) => (
                            <li
                                key={idx}
                                style={{ display: "flex", flexDirection: "column" }}
                            >
                              <div
                                  style={{ display: "flex", justifyContent: "space-between" }}
                              >
                                <span>{it.label}</span>
                                <span>{renderPrice(it)}</span>
                              </div>
                              {it.valueLabel && (
                                  <span
                                      style={{ color: "#666", marginTop: "0.25rem" }}
                                  >
                          {it.valueLabel}
                        </span>
                              )}
                            </li>
                        ))}
                      </ul>
                    </React.Fragment>
                ))}

                {!individualInquiry && (
                    <p>
                      <span>Galutinė kaina</span>
                      <span>{formatPrice(computedTotal)}</span>
                    </p>
                )}
              </div>
            </>
        )}
      </div>
  );
};

export default Summary;
