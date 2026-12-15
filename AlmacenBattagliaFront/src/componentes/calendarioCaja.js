import React, { useState, useEffect } from "react";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

const ESTILOS_CALENDARIO_CAJA = `
  * {
    box-sizing: border-box;
  }

  .calendario-caja-container {
    max-width: 1360px;
    margin: 0 auto;
    padding: 18px 24px 40px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1e293b;
    background-color: #f8fafc;
    min-height: 100vh;
  }

  .caja-volver-btn {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #0f172a;
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    margin-bottom: 14px;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .caja-volver-btn:hover {
    background-color: #e2e8f0;
    border-color: #94a3b8;
  }

  .caja-titulo-banner {
    margin: 0 0 20px;
    padding: 16px 24px;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    border-radius: 12px;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.4px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  }

  .caja-seccion-titulo {
    margin: 28px 0 12px;
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
  }

  .tabla-caja-wrapper {
    background-color: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    overflow-x: auto;
  }

  .tabla-caja {
    width: 100%;
    border-collapse: collapse;
  }

  .tabla-caja th {
    background-color: #1e293b;
    color: #ffffff;
    padding: 13px 14px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
  }

  .tabla-caja td {
    border-bottom: 1px solid #e2e8f0;
    padding: 12px 14px;
    text-align: center;
    font-size: 16px;
    color: #1e293b;
  }

  .tabla-caja tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }

  .calendario-card {
    background-color: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    padding: 16px;
  }

  .calendario-card .rbc-calendar {
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  .calendario-card .rbc-toolbar button {
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    color: #0f172a;
    font-weight: 600;
    cursor: pointer;
  }

  .calendario-card .rbc-toolbar button.rbc-active {
    background-color: #2563eb;
    border-color: #2563eb;
    color: #ffffff;
  }
`;

const CalendarioCaja = ({ handleBackInicio }) => {
  const [datosCaja, setDatosCaja] = useState([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date());

  useEffect(() => {
    const styleId = "estilos-calendario-caja-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_CALENDARIO_CAJA;
      document.head.appendChild(styleEl);
    }
  }, []);

  useEffect(() => {
    const obtenerDatosCaja = async () => {
      try {
        const response = await fetch("http://localhost:3000/caja");
        if (response.ok) {
          const datos = await response.json();
          setDatosCaja(datos);
        } else {
          console.error(
            `Error al obtener los datos de caja. Código: ${response.status}`,
          );
        }
      } catch (error) {
        console.error("Error en la petición:", error.message);
      }
    };

    obtenerDatosCaja();
  }, []);

  const localizer = momentLocalizer(moment);

  const eventosCaja = datosCaja.flatMap((caja) => {
    const fecha = moment(caja.fecha).toDate();
    const eventos = [];

    const total = Number(caja.efectivo || 0) + Number(caja.cuenta_dni || 0);
    if (total > 0) {
      eventos.push({
        title: `💰 $${total}`,
        start: fecha,
        end: fecha,
        tipo: "normal",
      });
    }

    if (Number(caja.fiado || 0) > 0) {
      eventos.push({
        title: `📕 $${Number(caja.fiado)}`,
        start: fecha,
        end: fecha,
        tipo: "fiado",
      });
    }

    return eventos;
  });

  const eventPropGetter = (event) => {
    let backgroundColor = "#16a34a";
    if (event.tipo === "fiado") backgroundColor = "#dc2626";

    return {
      style: {
        backgroundColor,
        color: "#ffffff",
        fontSize: "13px",
        fontWeight: "600",
        textAlign: "center",
        borderRadius: "6px",
        border: "none",
      },
    };
  };

  const fechaFormateada = moment(fechaSeleccionada).format("YYYY-MM-DD");
  const datosFiltrados = datosCaja.filter(
    (caja) => moment(caja.fecha).format("YYYY-MM-DD") === fechaFormateada,
  );

  return (
    <div className="calendario-caja-container">
      <button
        type="button"
        onClick={handleBackInicio}
        className="caja-volver-btn"
      >
        ← Volver
      </button>

      <h2 className="caja-titulo-banner">Resumen de Caja</h2>

      <div className="tabla-caja-wrapper">
        <table className="tabla-caja">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Efectivo</th>
              <th>Pago virtual</th>
              <th>Total</th>
              <th>Fiado</th>
            </tr>
          </thead>
          <tbody>
            {datosFiltrados.length > 0 ? (
              datosFiltrados.map((caja, index) => {
                const efectivo = Number(caja.efectivo || 0);
                const cuentaDni = Number(caja.cuenta_dni || 0);
                const fiado = Number(caja.fiado || 0);
                const total = efectivo + cuentaDni;
                return (
                  <tr key={caja.id ?? index}>
                    <td>{moment(caja.fecha).format("DD-MM-YYYY")}</td>
                    <td>${efectivo}</td>
                    <td>${cuentaDni}</td>
                    <td>
                      <strong>${total}</strong>
                    </td>
                    <td>${fiado}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td>{moment(fechaSeleccionada).format("DD-MM-YYYY")}</td>
                <td>$0</td>
                <td>$0</td>
                <td>
                  <strong>$0</strong>
                </td>
                <td>$0</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="caja-seccion-titulo">Vista Calendario</h2>
      <div className="calendario-card">
        <BigCalendar
          localizer={localizer}
          events={eventosCaja}
          defaultDate={fechaSeleccionada}
          views={["month", "week"]}
          defaultView="month"
          selectable={true}
          onSelectSlot={(slotInfo) => setFechaSeleccionada(slotInfo.start)}
          onSelectEvent={(event) => setFechaSeleccionada(event.start)}
          eventPropGetter={eventPropGetter}
          style={{ height: "500px" }}
        />
      </div>
    </div>
  );
};

export default CalendarioCaja;
