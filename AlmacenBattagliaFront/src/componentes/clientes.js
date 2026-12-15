import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { obtenerFechaActual, procesarCaja } from "./funciones";

const ESTILOS_CLIENTES = `
  * {
    box-sizing: border-box;
  }

  .clientes-page {
    max-width: 1360px;
    margin: 0 auto;
    padding: 18px 24px 36px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1e293b;
    background-color: #f8fafc;
    min-height: 100vh;
  }

  .clientes-volver-btn {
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

  .clientes-volver-btn:hover {
    background-color: #e2e8f0;
    border-color: #94a3b8;
  }

  .clientes-header {
    margin: 0 0 20px;
    padding: 16px 24px;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    border-radius: 12px;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: 0.5px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  }

  .clientes-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    background-color: #ffffff;
    padding: 14px 16px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    margin-bottom: 20px;
  }

  .clientes-btn {
    padding: 10px 16px;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: filter 0.15s ease, opacity 0.15s ease;
  }

  .clientes-btn:hover:not(:disabled) {
    filter: brightness(1.07);
  }

  .clientes-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .clientes-btn--agregar {
    background-color: #16a34a;
    color: #ffffff;
  }

  .clientes-btn--editar {
    background-color: #ea580c;
    color: #ffffff;
  }

  .clientes-btn--eliminar {
    background-color: #dc2626;
    color: #ffffff;
  }

  .clientes-btn--cobrar {
    background-color: #7c3aed;
    color: #ffffff;
  }

  .clientes-btn--ojo {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 40px;
    padding: 0;
    background-color: #f1f5f9;
    color: #0f172a;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .clientes-btn--ojo:hover {
    background-color: #e2e8f0;
    border-color: #94a3b8;
  }

  .clientes-buscador {
    flex: 1 1 240px;
    min-width: 200px;
    padding: 10px 14px;
    font-size: 15px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
  }

  .clientes-buscador:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .clientes-tabla-wrapper {
    background-color: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    overflow-x: auto;
  }

  .clientes-tabla {
    width: 100%;
    border-collapse: collapse;
  }

  .clientes-tabla th {
    background-color: #1e293b;
    color: #ffffff;
    padding: 13px 14px;
    text-align: left;
    font-size: 15px;
    font-weight: 600;
  }

  .clientes-tabla th.col-estado,
  .clientes-tabla td.col-estado {
    text-align: right;
    white-space: nowrap;
  }

  .clientes-tabla td {
    padding: 12px 14px;
    font-size: 16px;
    color: #1e293b;
    border-bottom: 1px solid #e2e8f0;
    cursor: pointer;
  }

  .clientes-tabla tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }

  .clientes-tabla tbody tr:hover {
    background-color: #eff6ff;
  }

  .clientes-tabla tbody tr.fila-seleccionada {
    background-color: #dbeafe;
    font-weight: 600;
  }

  .deuda-oculta {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    background-color: #f1f5f9;
    color: #64748b;
    letter-spacing: 1px;
  }

  .estado-deuda-sin {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    background-color: #e2e8f0;
    color: #475569;
  }

  .estado-deuda-con-punto {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
  }

  .punto-deuda {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
    box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.08);
  }

  .punto-deuda--verde {
    background-color: #16a34a;
  }

  .punto-deuda--amarillo {
    background-color: #eab308;
  }

  .punto-deuda--naranja {
    background-color: #f97316;
  }

  .punto-deuda--rojo {
    background-color: #dc2626;
  }

  /* Formularios Agregar / Editar */
  .form-cliente-card {
    max-width: 680px;
    margin: 10px auto;
    background-color: #ffffff;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
    overflow: hidden;
  }

  .form-cliente-header-agregar {
    margin: 0;
    padding: 18px 24px;
    background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
    color: #ffffff;
    font-size: 26px;
    font-weight: 700;
    text-align: center;
  }

  .form-cliente-header-editar {
    margin: 0;
    padding: 18px 24px;
    background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%);
    color: #ffffff;
    font-size: 26px;
    font-weight: 700;
    text-align: center;
  }

  .form-cliente-body {
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .form-cliente-campo {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 16px;
    font-weight: 600;
    color: #334155;
  }

  .form-cliente-campo input {
    width: 100%;
    padding: 10px 12px;
    font-size: 16px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    outline: none;
  }

  .form-cliente-campo input:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .form-cliente-mensaje {
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    text-align: center;
  }

  .form-cliente-mensaje--ok {
    background-color: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
  }

  .form-cliente-mensaje--error {
    background-color: #fee2e2;
    color: #7f1d1d;
    border: 1px solid #fca5a5;
  }

  .form-cliente-acciones {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 8px;
  }

  .btn-secundario {
    padding: 11px 18px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #e2e8f0;
    color: #1e293b;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-secundario:hover {
    background-color: #cbd5e1;
  }

  .btn-primario {
    padding: 11px 20px;
    border: none;
    border-radius: 8px;
    background-color: #1d4ed8;
    color: #ffffff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-primario:hover {
    background-color: #1e40af;
  }

  /* Vista Cobrar Cliente */
  .cobrar-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr);
    gap: 20px;
    align-items: start;
  }

  .tabla-cobrar {
    width: 100%;
    border-collapse: collapse;
    background-color: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }

  .tabla-cobrar th {
    background-color: #2563eb;
    color: #ffffff;
    padding: 13px 12px;
    text-align: center;
    font-size: 16px;
    font-weight: 600;
  }

  .tabla-cobrar td {
    padding: 11px 12px;
    font-size: 16px;
    color: #1e293b;
    text-align: center;
    border-bottom: 1px solid #e2e8f0;
  }

  .tabla-cobrar tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }

  .tabla-cobrar tbody tr:hover {
    background-color: #eff6ff;
  }

  .cobranza-card {
    background-color: #ffffff;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
    overflow: hidden;
  }

  .cobranza-total {
    margin: 0;
    padding: 16px;
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    color: #ffffff;
    font-size: 24px;
    font-weight: 800;
    text-align: center;
  }

  .cobranza-seccion {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .metodo-pago-box {
    background-color: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 12px;
  }

  .metodo-pago-box h6 {
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 700;
    color: #334155;
    text-transform: uppercase;
  }

  .metodo-pago-opciones {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }

  .metodo-pago-opciones label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }

  .cobranza-btn {
    width: 100%;
    padding: 12px 14px;
    border: none;
    border-radius: 10px;
    background-color: #1d4ed8;
    color: #ffffff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }

  .cobranza-btn:hover:not(:disabled) {
    background-color: #1e40af;
  }

  .cobranza-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .entrega-fila {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
    font-weight: 600;
  }

  .entrega-fila input {
    flex: 1;
    padding: 9px 12px;
    font-size: 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
  }

  .arca-mensaje {
    margin: 4px 0 0;
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
  }

  .arca-mensaje--ok {
    background-color: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
  }

  .arca-mensaje--error {
    background-color: #fee2e2;
    color: #7f1d1d;
    border: 1px solid #fca5a5;
  }

  /* Modal bonito de aviso / confirmación */
  .modal-alerta-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.58);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 9999;
  }

  .modal-alerta-box {
    width: 100%;
    max-width: 440px;
    background-color: #ffffff;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 22px 48px rgba(15, 23, 42, 0.28);
    overflow: hidden;
  }

  .modal-alerta-top {
    padding: 14px 20px;
    font-size: 18px;
    font-weight: 700;
    color: #ffffff;
  }

  .modal-alerta-top--info {
    background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
  }

  .modal-alerta-top--ok {
    background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
  }

  .modal-alerta-top--error {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  }

  .modal-alerta-top--confirm {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  }

  .modal-alerta-content {
    padding: 20px;
    font-size: 16px;
    line-height: 1.45;
    color: #1e293b;
    white-space: pre-line;
  }

  .modal-alerta-footer {
    padding: 0 20px 18px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  @media (max-width: 960px) {
    .cobrar-layout {
      grid-template-columns: 1fr;
    }
  }
`;

const IconoOjo = ({ abierto }) =>
  abierto ? (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

const ModalAlerta = ({ modal, onCerrar }) => {
  if (!modal) return null;

  const esConfirm = Boolean(modal.onConfirm);
  const variante = modal.variante || (esConfirm ? "confirm" : "info");

  return (
    <div
      className="modal-alerta-backdrop"
      onClick={!esConfirm ? onCerrar : undefined}
    >
      <div className="modal-alerta-box" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-alerta-top modal-alerta-top--${variante}`}>
          {modal.titulo || (esConfirm ? "Confirmar acción" : "Aviso")}
        </div>
        <div className="modal-alerta-content">{modal.mensaje}</div>
        <div className="modal-alerta-footer">
          {esConfirm ? (
            <>
              <button
                type="button"
                className="btn-secundario"
                onClick={onCerrar}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primario"
                onClick={async () => {
                  const accion = modal.onConfirm;
                  onCerrar();
                  if (accion) await accion();
                }}
              >
                Aceptar
              </button>
            </>
          ) : (
            <button type="button" className="btn-primario" onClick={onCerrar}>
              Aceptar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const renderIndicadorDeuda = (monto, visible) => {
  if (!visible) {
    return <span className="deuda-oculta">•••</span>;
  }

  const deuda = Number(monto || 0);
  if (deuda <= 0) {
    return <span className="estado-deuda-sin">Sin deuda</span>;
  }

  let claseColor = "punto-deuda--verde";
  if (deuda > 500000) {
    claseColor = "punto-deuda--rojo";
  } else if (deuda > 300000) {
    claseColor = "punto-deuda--naranja";
  } else if (deuda > 150000) {
    claseColor = "punto-deuda--amarillo";
  }

  return (
    <span className="estado-deuda-con-punto" title={`Deuda: $${deuda}`}>
      <span>${deuda.toLocaleString("es-AR")}</span>
      <span className={`punto-deuda ${claseColor}`} />
    </span>
  );
};

const VistaAgregarCliente = ({ onVolver, onGuardado }) => {
  const [cliente, setCliente] = useState({
    Nombre: "",
    Telefono: "",
    Direccion: "",
  });
  const [mensaje, setMensaje] = useState(null);

  const handleChange = (e) => {
    setCliente({ ...cliente, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const responseExistente = await fetch("http://localhost:3000/clientes");
      const dataClientes = await responseExistente.json();

      const clienteExiste = dataClientes.some(
        (c) =>
          String(c.Nombre || "")
            .trim()
            .toLowerCase() === cliente.Nombre.trim().toLowerCase(),
      );

      if (clienteExiste) {
        setMensaje({ tipo: "error", texto: "Ese cliente ya existe." });
        setTimeout(() => setMensaje(null), 2000);
        return;
      }

      const response = await fetch("http://localhost:3000/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cliente),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      setMensaje({ tipo: "ok", texto: "Cliente ingresado correctamente." });
      setCliente({ Nombre: "", Telefono: "", Direccion: "" });

      setTimeout(() => {
        setMensaje(null);
        onGuardado();
      }, 1000);
    } catch (error) {
      console.error("Error durante la solicitud:", error);
    }
  };

  return (
    <div className="form-cliente-card">
      <h2 className="form-cliente-header-agregar">Agregar Cliente</h2>
      <form className="form-cliente-body" onSubmit={handleSubmit}>
        <label className="form-cliente-campo">
          Nombre y Apellido:
          <input
            type="text"
            name="Nombre"
            value={cliente.Nombre}
            onChange={handleChange}
            required
          />
        </label>

        <label className="form-cliente-campo">
          Teléfono:
          <input
            type="text"
            name="Telefono"
            value={cliente.Telefono}
            onChange={handleChange}
          />
        </label>

        <label className="form-cliente-campo">
          Dirección:
          <input
            type="text"
            name="Direccion"
            value={cliente.Direccion}
            onChange={handleChange}
          />
        </label>

        {mensaje && (
          <div
            className={`form-cliente-mensaje ${
              mensaje.tipo === "ok"
                ? "form-cliente-mensaje--ok"
                : "form-cliente-mensaje--error"
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <div className="form-cliente-acciones">
          <button type="button" className="btn-secundario" onClick={onVolver}>
            Volver
          </button>
          <button type="submit" className="btn-primario">
            Agregar
          </button>
        </div>
      </form>
    </div>
  );
};

const VistaEditarCliente = ({ selectedCliente, onVolver, onGuardado }) => {
  const [cliente, setCliente] = useState({
    Nombre: "",
    Telefono: "",
    Direccion: "",
  });
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    if (selectedCliente) {
      setCliente({
        Nombre: selectedCliente.Nombre || "",
        Telefono: selectedCliente.Telefono || "",
        Direccion: selectedCliente.Direccion || "",
      });
    }
  }, [selectedCliente]);

  const handleChange = (e) => {
    setCliente({ ...cliente, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const responseClientes = await fetch("http://localhost:3000/clientes");
      const dataClientes = await responseClientes.json();

      const nombreRepetido = dataClientes.some(
        (c) =>
          c.ClienteID !== selectedCliente.ClienteID &&
          String(c.Nombre || "")
            .trim()
            .toLowerCase() === cliente.Nombre.trim().toLowerCase(),
      );

      if (nombreRepetido) {
        setMensaje({ tipo: "error", texto: "Ese cliente ya existe." });
        setTimeout(() => setMensaje(null), 2000);
        return;
      }

      const response = await fetch(
        `http://localhost:3000/clientes/${selectedCliente.ClienteID}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cliente),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      setMensaje({ tipo: "ok", texto: "Cliente actualizado correctamente." });
      setTimeout(() => {
        setMensaje(null);
        onGuardado();
      }, 1000);
    } catch (error) {
      console.error("Error durante la solicitud:", error);
    }
  };

  return (
    <div className="form-cliente-card">
      <h2 className="form-cliente-header-editar">Editar Cliente</h2>
      <form className="form-cliente-body" onSubmit={handleSubmit}>
        <label className="form-cliente-campo">
          Nombre y Apellido:
          <input
            type="text"
            name="Nombre"
            value={cliente.Nombre}
            onChange={handleChange}
            required
          />
        </label>

        <label className="form-cliente-campo">
          Teléfono:
          <input
            type="text"
            name="Telefono"
            value={cliente.Telefono}
            onChange={handleChange}
          />
        </label>

        <label className="form-cliente-campo">
          Dirección:
          <input
            type="text"
            name="Direccion"
            value={cliente.Direccion}
            onChange={handleChange}
          />
        </label>

        {mensaje && (
          <div
            className={`form-cliente-mensaje ${
              mensaje.tipo === "ok"
                ? "form-cliente-mensaje--ok"
                : "form-cliente-mensaje--error"
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <div className="form-cliente-acciones">
          <button type="button" className="btn-secundario" onClick={onVolver}>
            Volver
          </button>
          <button type="submit" className="btn-primario">
            Guardar cambios
          </button>
        </div>
      </form>
    </div>
  );
};

const VistaCobrarCliente = ({ selectedCliente, onVolver, abrirModal }) => {
  const [metodoPago, setMetodoPago] = useState("");
  const [valorIngresado, setValorIngresado] = useState("");
  const [datosMercaderia, setDatosMercaderia] = useState([]);
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [facturandoArca, setFacturandoArca] = useState(false);
  const [estadoArca, setEstadoArca] = useState(null);

  const calcularTotal = () => {
    const total = datosMercaderia.reduce((acum, mercaderia) => {
      const precio = parseFloat(mercaderia.precio) || 0;
      const cantidad = parseFloat(mercaderia.cantidad) || 0;
      return acum + precio * cantidad;
    }, 0);

    return total.toFixed(2).replace(/\.00$/, "");
  };

  const fetchData = useCallback(async () => {
    if (!selectedCliente) return;
    try {
      const clienteID = selectedCliente.ClienteID;
      const response = await fetch(
        `http://localhost:3000/cliente_mercaderia/mercaderias/${clienteID}`,
      );
      const data = await response.json();
      setDatosMercaderia(data);
      setProductosSeleccionados(data);
    } catch (error) {
      console.error("Error al obtener datos de mercadería:", error.message);
    }
  }, [selectedCliente]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const facturarEnArcaSiCorresponde = async (medio, monto) => {
    if (medio !== "cuentaDni") return;

    setFacturandoArca(true);
    setEstadoArca(null);
    const fechaCobro = obtenerFechaActual();

    try {
      const response = await fetch("http://localhost:3000/arca/facturar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          total: Number(monto),
          medioPago: "cuentaDni",
          fecha: fechaCobro,
          clienteId: selectedCliente?.ClienteID,
          clienteNombre: selectedCliente?.Nombre,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.ok) {
        setEstadoArca({
          tipo: "ok",
          mensaje: data.modoPrueba
            ? `Cobro con Cuenta DNI registrado en ARCA (modo prueba) - CAE sim: ${data.cae}`
            : `Comprobante ARCA aprobado - CAE: ${data.cae}`,
        });
      } else {
        setEstadoArca({
          tipo: "error",
          mensaje:
            data?.error ||
            "Cobro registrado en caja, pero hubo un problema al facturar en ARCA.",
        });
      }
    } catch (error) {
      console.error("Error en Cobro Cuenta DNI / ARCA:", error);
      setEstadoArca({
        tipo: "error",
        mensaje:
          "Cobro procesado, sin respuesta del servicio ARCA en localhost:3000.",
      });
    } finally {
      setFacturandoArca(false);
    }
  };

  const ejecutarCobroTotal = async (valor) => {
    const medioUsado = metodoPago;
    try {
      const clienteID = selectedCliente.ClienteID;
      await axios.delete(
        `http://localhost:3000/cliente_mercaderia/eliminar/${clienteID}`,
      );
      await procesarCaja(medioUsado, Number(valor), obtenerFechaActual);

      setDatosMercaderia([]);
      setValorIngresado("");
      setProductosSeleccionados([]);
      setMetodoPago("");

      await facturarEnArcaSiCorresponde(medioUsado, valor);

      abrirModal({
        titulo: "Cobro realizado",
        variante: "ok",
        mensaje: `Se cobraron $${valor} en ${medioUsado.toUpperCase()}.`,
      });
    } catch (error) {
      console.error("Error al procesar el cobro total:", error);
      abrirModal({
        titulo: "Error al cobrar",
        variante: "error",
        mensaje: "Hubo un error al procesar el cobro.",
      });
    }
  };

  const realizarCobroTotal = async (valor) => {
    abrirModal({
      titulo: "Confirmar cobro total",
      variante: "confirm",
      mensaje: `¿Desea cobrar el total de $${valor} en ${metodoPago.toUpperCase()}?`,
      onConfirm: () => ejecutarCobroTotal(valor),
    });
  };

  const ejecutarCobroParcial = async (
    valor,
    idsClienteMercaderiaSeleccionados,
    diferencia,
  ) => {
    const clienteID = selectedCliente.ClienteID;
    const medioUsado = metodoPago;
    try {
      for (const idEliminar of idsClienteMercaderiaSeleccionados) {
        await axios.delete(
          `http://localhost:3000/cliente_mercaderia/${idEliminar}`,
        );
      }

      await procesarCaja(medioUsado, valor, obtenerFechaActual);
      setValorIngresado("");

      const fecha = obtenerFechaActual();

      if (diferencia > 0) {
        const codigoCredito = `${diferencia}${fecha}`;
        const nombreCredito = `Resto del pago efectuado el ${fecha}`;

        try {
          await axios.get(
            `http://localhost:3000/mercaderia/codigo/${codigoCredito}`,
          );
        } catch (error) {
          if (error.response && error.response.status === 404) {
            await axios.post("http://localhost:3000/mercaderia", {
              codigo: codigoCredito,
              Nombre: nombreCredito,
              Precio: diferencia,
            });
          } else {
            abrirModal({
              titulo: "Error de crédito",
              variante: "error",
              mensaje: "Hubo un error al verificar si el crédito ya existe.",
            });
            return;
          }
        }

        await axios.post("http://localhost:3000/cliente_mercaderia", {
          ClienteID: clienteID,
          codigo: codigoCredito,
          cantidad: 1,
          fecha: fecha,
        });
      }

      setProductosSeleccionados([]);
      setMetodoPago("");
      await fetchData();
      await facturarEnArcaSiCorresponde(medioUsado, valor);

      abrirModal({
        titulo: "Cobro parcial registrado",
        variante: "ok",
        mensaje: `Se cobraron $${valor} en ${medioUsado.toUpperCase()}.`,
      });
    } catch (error) {
      console.error("Error al procesar el cobro parcial:", error);
      abrirModal({
        titulo: "Error al cobrar",
        variante: "error",
        mensaje: "Hubo un error al procesar el cobro.",
      });
    }
  };

  const realizarCobroParcial = async (valor) => {
    if (!productosSeleccionados || productosSeleccionados.length === 0) {
      abrirModal({
        titulo: "Sin productos",
        variante: "info",
        mensaje: "No hay productos seleccionados.",
      });
      return;
    }

    const disponibles = datosMercaderia.filter((m) =>
      productosSeleccionados.includes(m),
    );

    let acumulado = 0;
    const seleccionParaCobrar = [];
    const idsClienteMercaderiaSeleccionados = [];
    const clienteID = selectedCliente.ClienteID;

    const usoPorCodigo = {};
    const cacheIDsPorCodigo = {};

    for (const producto of disponibles) {
      if (
        !producto ||
        isNaN(parseFloat(producto.precio)) ||
        isNaN(parseFloat(producto.cantidad)) ||
        !producto.codigo
      ) {
        continue;
      }

      const precioUnitario = parseFloat(producto.precio);
      const cantidadTotal = parseFloat(producto.cantidad);
      const totalProducto = precioUnitario * cantidadTotal;

      if (acumulado < valor) {
        acumulado += totalProducto;
        seleccionParaCobrar.push({ ...producto });

        const codigo = producto.codigo;
        usoPorCodigo[codigo] = (usoPorCodigo[codigo] || 0) + 1;

        if (!cacheIDsPorCodigo[codigo]) {
          try {
            const response = await axios.get(
              `http://localhost:3000/cliente_mercaderia/${clienteID}/mercaderias/${codigo}/ids`,
            );
            cacheIDsPorCodigo[codigo] = response.data || [];
          } catch (error) {
            console.error(`Error obteniendo IDs de ${producto.codigo}`, error);
            continue;
          }
        }

        const index = usoPorCodigo[codigo] - 1;
        const idSeleccionado = cacheIDsPorCodigo[codigo][index];
        if (idSeleccionado) {
          idsClienteMercaderiaSeleccionados.push(idSeleccionado);
        }
      }

      if (acumulado >= valor) break;
    }

    const diferencia = acumulado - valor;
    let mensaje = `Se han seleccionado ${seleccionParaCobrar.length} productos por un total de $${acumulado}.`;
    if (diferencia > 0) {
      mensaje += `\nSe generará un crédito de $${diferencia} debido a la diferencia.`;
    }

    abrirModal({
      titulo: "Confirmar cobro parcial",
      variante: "confirm",
      mensaje,
      onConfirm: () =>
        ejecutarCobroParcial(
          valor,
          idsClienteMercaderiaSeleccionados,
          diferencia,
        ),
    });
  };

  const handleCobrar = async (valor) => {
    if (!metodoPago) {
      abrirModal({
        titulo: "Forma de pago requerida",
        variante: "info",
        mensaje: "Debe seleccionar una forma de pago.",
      });
      return;
    }
    if (valor <= 0 || Number.isNaN(valor)) {
      abrirModal({
        titulo: "Monto inválido",
        variante: "info",
        mensaje: "El valor debe ser mayor que 0.",
      });
      return;
    }
    if (valor === Number(calcularTotal())) {
      await realizarCobroTotal(valor);
    } else {
      await realizarCobroParcial(valor);
    }
  };

  return (
    <div>
      <button type="button" onClick={onVolver} className="clientes-volver-btn">
        ← Volver a Clientes
      </button>
      <h2 className="clientes-header">{selectedCliente?.Nombre}</h2>

      <div className="cobrar-layout">
        <table className="tabla-cobrar">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Producto (cantidad)</th>
              <th>Precio</th>
            </tr>
          </thead>
          <tbody>
            {datosMercaderia.map((mercaderia, index) => (
              <tr key={index}>
                <td>{mercaderia.fecha}</td>
                <td>
                  {mercaderia.Nombre} (
                  {parseFloat(mercaderia.cantidad)
                    .toString()
                    .replace(/\.00$/, "")}
                  )
                </td>
                <td>
                  $
                  {(mercaderia.precio * mercaderia.cantidad)
                    .toFixed(2)
                    .replace(/\.00$/, "")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="cobranza-card">
          <h4 className="cobranza-total">Deuda Total: $ {calcularTotal()}</h4>

          <div className="cobranza-seccion">
            <div className="metodo-pago-box">
              <h6>Forma de pago</h6>
              <div className="metodo-pago-opciones">
                <label>
                  <input
                    type="radio"
                    name="metodoPago"
                    value="efectivo"
                    checked={metodoPago === "efectivo"}
                    onChange={() => setMetodoPago("efectivo")}
                  />
                  Efectivo
                </label>
                <label>
                  <input
                    type="radio"
                    name="metodoPago"
                    value="cuentaDni"
                    checked={metodoPago === "cuentaDni"}
                    onChange={() => setMetodoPago("cuentaDni")}
                  />
                  Cuenta DNI
                </label>
              </div>
            </div>

            <button
              type="button"
              className="cobranza-btn"
              disabled={Number(calcularTotal()) === 0 || facturandoArca}
              onClick={() => handleCobrar(Number(calcularTotal()))}
            >
              {facturandoArca
                ? "Facturando en ARCA..."
                : `Cobrar total: $ ${calcularTotal()}`}
            </button>

            <hr />

            <div className="entrega-fila">
              <label>Entrega:</label>
              <input
                type="number"
                value={valorIngresado}
                onChange={(e) => setValorIngresado(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="cobranza-btn"
              disabled={!valorIngresado || facturandoArca}
              onClick={() => {
                const valor = parseFloat(valorIngresado);
                if (!metodoPago) {
                  abrirModal({
                    titulo: "Forma de pago requerida",
                    variante: "info",
                    mensaje:
                      "Por favor, seleccione una forma de pago antes de cobrar.",
                  });
                  return;
                }
                if (valor > Number(calcularTotal())) {
                  abrirModal({
                    titulo: "Monto excedido",
                    variante: "info",
                    mensaje: "El valor ingresado es mayor que la deuda total.",
                  });
                  return;
                }
                handleCobrar(valor);
              }}
            >
              {facturandoArca
                ? "Facturando en ARCA..."
                : `Cobrar: $ ${valorIngresado || 0}`}
            </button>

            {estadoArca && (
              <p
                className={`arca-mensaje ${
                  estadoArca.tipo === "ok"
                    ? "arca-mensaje--ok"
                    : "arca-mensaje--error"
                }`}
              >
                {estadoArca.mensaje}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Clientes = ({ handleBackInicio }) => {
  const [clientes, setClientes] = useState([]);
  const [deudasPorCliente, setDeudasPorCliente] = useState({});
  const [mostrarDeudas, setMostrarDeudas] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [subvista, setSubvista] = useState("lista");
  const [refresh, setRefresh] = useState(false);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    const styleId = "estilos-clientes-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_CLIENTES;
      document.head.appendChild(styleEl);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:3000/clientes");
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setClientes(data);

        const entradasDeuda = await Promise.all(
          data.map(async (c) => {
            try {
              const resMerc = await fetch(
                `http://localhost:3000/cliente_mercaderia/mercaderias/${c.ClienteID}`,
              );
              if (!resMerc.ok) return [c.ClienteID, 0];
              const items = await resMerc.json();
              const total = Array.isArray(items)
                ? items.reduce((acc, item) => {
                    const p = parseFloat(item.precio) || 0;
                    const cant = parseFloat(item.cantidad) || 0;
                    return acc + p * cant;
                  }, 0)
                : 0;
              return [c.ClienteID, total];
            } catch {
              return [c.ClienteID, 0];
            }
          }),
        );

        setDeudasPorCliente(Object.fromEntries(entradasDeuda));
      } catch (error) {
        console.error("Error durante la solicitud:", error);
      }
    };

    fetchData();
  }, [refresh]);

  const ejecutarEliminarCliente = async (cliente) => {
    try {
      const countResponse = await fetch(
        `http://localhost:3000/cliente_mercaderia/count/${cliente.ClienteID}`,
      );
      if (!countResponse.ok) {
        throw new Error("Error al verificar registros asociados");
      }

      const { count } = await countResponse.json();
      if (count > 0) {
        setModal({
          titulo: "No se puede eliminar",
          variante: "info",
          mensaje: `No se puede eliminar al cliente ${cliente.Nombre} porque aun no ha regularizado su deuda.`,
        });
        return;
      }

      const deleteResponse = await fetch(
        `http://localhost:3000/clientes/${cliente.ClienteID}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (!deleteResponse.ok) {
        throw new Error("Error al eliminar el cliente");
      }

      setClientes((prev) =>
        prev.filter((c) => c.ClienteID !== cliente.ClienteID),
      );
      setClienteSeleccionado(null);

      setModal({
        titulo: "Cliente eliminado",
        variante: "ok",
        mensaje: `Se eliminó al cliente ${cliente.Nombre} correctamente.`,
      });
    } catch (error) {
      console.error("Error durante la eliminación:", error);
      setModal({
        titulo: "Error",
        variante: "error",
        mensaje: "Ocurrió un error al intentar eliminar el cliente.",
      });
    }
  };

  const handleEliminarCliente = () => {
    if (!clienteSeleccionado) return;
    const objetivo = clienteSeleccionado;

    setModal({
      titulo: "Eliminar cliente",
      variante: "confirm",
      mensaje: `¿Estás seguro de que quieres eliminar a ${objetivo.Nombre}?`,
      onConfirm: () => ejecutarEliminarCliente(objetivo),
    });
  };

  const clientesFiltrados = (() => {
    const q = busqueda.trim().toLowerCase();
    const lista = !q
      ? clientes
      : clientes.filter((c) => {
          const nombre = String(c.Nombre || "").toLowerCase();
          const tel = String(c.Telefono || "").toLowerCase();
          const dir = String(c.Direccion || "").toLowerCase();
          return nombre.includes(q) || tel.includes(q) || dir.includes(q);
        });

    return [...lista].sort((a, b) =>
      String(a.Nombre || "").localeCompare(String(b.Nombre || "")),
    );
  })();

  return (
    <div className="clientes-page">
      <ModalAlerta modal={modal} onCerrar={() => setModal(null)} />

      {subvista === "agregar" && (
        <VistaAgregarCliente
          onVolver={() => setSubvista("lista")}
          onGuardado={() => {
            setSubvista("lista");
            setRefresh((prev) => !prev);
          }}
        />
      )}

      {subvista === "editar" && clienteSeleccionado && (
        <VistaEditarCliente
          selectedCliente={clienteSeleccionado}
          onVolver={() => setSubvista("lista")}
          onGuardado={() => {
            setSubvista("lista");
            setRefresh((prev) => !prev);
          }}
        />
      )}

      {subvista === "cobrar" && clienteSeleccionado && (
        <VistaCobrarCliente
          selectedCliente={clienteSeleccionado}
          abrirModal={setModal}
          onVolver={() => {
            setSubvista("lista");
            setRefresh((prev) => !prev);
          }}
        />
      )}

      {subvista === "lista" && (
        <>
          <button
            type="button"
            onClick={handleBackInicio}
            className="clientes-volver-btn"
          >
            ← Volver
          </button>

          <h2 className="clientes-header">Clientes</h2>

          <div className="clientes-toolbar">
            <button
              type="button"
              onClick={() => setSubvista("agregar")}
              className="clientes-btn clientes-btn--agregar"
            >
              + Agregar
            </button>

            <button
              type="button"
              onClick={() => setSubvista("editar")}
              className="clientes-btn clientes-btn--editar"
              disabled={!clienteSeleccionado}
            >
              Editar
            </button>

            <button
              type="button"
              className="clientes-btn clientes-btn--eliminar"
              disabled={!clienteSeleccionado}
              onClick={handleEliminarCliente}
            >
              Eliminar
            </button>

            <button
              type="button"
              onClick={() => setSubvista("cobrar")}
              className="clientes-btn clientes-btn--cobrar"
              disabled={!clienteSeleccionado}
            >
              Cobrar
            </button>

            <button
              type="button"
              className="clientes-btn--ojo"
              onClick={() => setMostrarDeudas((prev) => !prev)}
              title={
                mostrarDeudas
                  ? "Ocultar montos y estado de deuda"
                  : "Mostrar montos y estado de deuda"
              }
              aria-label={
                mostrarDeudas
                  ? "Ocultar montos y estado de deuda"
                  : "Mostrar montos y estado de deuda"
              }
            >
              <IconoOjo abierto={mostrarDeudas} />
            </button>

            <input
              type="text"
              className="clientes-buscador"
              placeholder="Buscar cliente por nombre, teléfono o dirección..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="clientes-tabla-wrapper">
            <table className="clientes-tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th className="col-estado">Estado / Deuda</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map((cliente) => {
                  const estaSeleccionado =
                    clienteSeleccionado?.ClienteID === cliente.ClienteID;
                  const deuda = deudasPorCliente[cliente.ClienteID] ?? 0;

                  return (
                    <tr
                      key={cliente.ClienteID}
                      className={estaSeleccionado ? "fila-seleccionada" : ""}
                      onClick={() => setClienteSeleccionado(cliente)}
                    >
                      <td>{cliente.Nombre}</td>
                      <td>{cliente.Telefono}</td>
                      <td>{cliente.Direccion}</td>
                      <td className="col-estado">
                        {renderIndicadorDeuda(deuda, mostrarDeudas)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Clientes;
