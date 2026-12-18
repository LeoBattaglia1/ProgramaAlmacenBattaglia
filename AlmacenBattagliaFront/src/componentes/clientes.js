import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  obtenerFechaActual,
  procesarCaja,
  formatearFechaDDMMAAAA,
  formatearTextoConFechas,
} from "./funciones";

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

  .clientes-btn--agregar { background-color: #16a34a; color: #ffffff; }
  .clientes-btn--editar { background-color: #ea580c; color: #ffffff; }
  .clientes-btn--eliminar { background-color: #dc2626; color: #ffffff; }
  .clientes-btn--cobrar { background-color: #7c3aed; color: #ffffff; }

  .clientes-btn--ojo-fila {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 30px;
    padding: 0;
    background-color: #f1f5f9;
    color: #0f172a;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .clientes-btn--ojo-fila:hover {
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

  .clientes-tabla { width: 100%; border-collapse: collapse; }

  .clientes-tabla th {
    background-color: #1e293b;
    color: #ffffff;
    padding: 13px 14px;
    text-align: left;
    font-size: 15px;
    font-weight: 600;
  }

  .clientes-tabla th.col-estado,
  .clientes-tabla td.col-estado { text-align: right; white-space: nowrap; }

  .clientes-tabla td {
    padding: 12px 14px;
    font-size: 16px;
    color: #1e293b;
    border-bottom: 1px solid #e2e8f0;
    cursor: pointer;
  }

  .clientes-tabla tbody tr:nth-child(even) { background-color: #f8fafc; }
  .clientes-tabla tbody tr:hover { background-color: #eff6ff; }
  .clientes-tabla tbody tr.fila-seleccionada { background-color: #dbeafe; font-weight: 600; }

  .celda-estado-deuda {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
  }

  .deuda-oculta {
    display: inline-flex;
    align-items: center;
    padding: 3px 8px;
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

  .punto-deuda { width: 13px; height: 13px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .punto-deuda--verde { background-color: #16a34a; }
  .punto-deuda--amarillo { background-color: #eab308; }
  .punto-deuda--naranja { background-color: #f97316; }
  .punto-deuda--rojo { background-color: #dc2626; }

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

  .form-cliente-body { padding: 24px; display: flex; flex-direction: column; gap: 14px; }
  .form-cliente-campo { display: flex; flex-direction: column; gap: 6px; font-size: 16px; font-weight: 600; color: #334155; }
  .form-cliente-campo input {
    width: 100%;
    padding: 10px 12px;
    font-size: 16px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
  }

  .form-cliente-mensaje { padding: 10px 14px; border-radius: 8px; font-size: 16px; font-weight: 600; text-align: center; }
  .form-cliente-mensaje--ok { background-color: #dcfce7; color: #14532d; border: 1px solid #86efac; }
  .form-cliente-mensaje--error { background-color: #fee2e2; color: #7f1d1d; border: 1px solid #fca5a5; }
  .form-cliente-acciones { display: flex; justify-content: space-between; gap: 12px; margin-top: 8px; }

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

  .btn-primario:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .cobrar-layout { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr); gap: 20px; align-items: start; }
  .tabla-cobrar { width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
  .tabla-cobrar th { background-color: #2563eb; color: #ffffff; padding: 13px 12px; text-align: center; font-size: 16px; }
  .tabla-cobrar td { padding: 11px 12px; font-size: 16px; color: #1e293b; text-align: center; border-bottom: 1px solid #e2e8f0; }

  .cobranza-card { background-color: #ffffff; border-radius: 14px; border: 1px solid #e2e8f0; overflow: hidden; }
  .cobranza-total { margin: 0; padding: 16px; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: #ffffff; font-size: 24px; font-weight: 800; text-align: center; }
  .cobranza-seccion { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
  .metodo-pago-box { background-color: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  .metodo-pago-box h6 { margin: 0 0 8px; font-size: 14px; font-weight: 700; color: #334155; text-transform: uppercase; }
  .metodo-pago-opciones { display: flex; gap: 16px; flex-wrap: wrap; }
  .metodo-pago-opciones label { display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; cursor: pointer; }

  .cobranza-btn { width: 100%; padding: 12px 14px; border: none; border-radius: 10px; background-color: #1d4ed8; color: #ffffff; font-size: 16px; font-weight: 700; cursor: pointer; }
  .cobranza-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .entrega-fila { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 600; }
  .entrega-fila input { flex: 1; padding: 9px 12px; font-size: 16px; border: 1px solid #cbd5e1; border-radius: 8px; }

  .arca-mensaje { margin: 4px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; }
  .arca-mensaje--ok { background-color: #dcfce7; color: #14532d; border: 1px solid #86efac; }
  .arca-mensaje--error { background-color: #fee2e2; color: #7f1d1d; border: 1px solid #fca5a5; }

  .modal-alerta-backdrop { position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 9999; }
  .modal-alerta-box { width: 100%; max-width: 420px; background-color: #ffffff; border-radius: 16px; overflow: hidden; }
  .modal-alerta-top { padding: 14px 20px; font-size: 18px; font-weight: 700; color: #ffffff; background: #16a34a; }
  .modal-alerta-content { padding: 20px; font-size: 16px; line-height: 1.45; white-space: pre-line; }
  .modal-alerta-footer { padding: 0 20px 18px; display: flex; justify-content: flex-end; }

  @media (max-width: 960px) { .cobrar-layout { grid-template-columns: 1fr; } }
`;

const redondear2 = (n) => Number(Number(n || 0).toFixed(2));

const IconoOjo = ({ abierto }) =>
  abierto ? (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

const ModalConfirmacion = ({ mensaje, onCerrar }) => {
  if (!mensaje) return null;
  return (
    <div className="modal-alerta-backdrop" onClick={onCerrar}>
      <div className="modal-alerta-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-alerta-top">Cobro realizado</div>
        <div className="modal-alerta-content">{mensaje}</div>
        <div className="modal-alerta-footer">
          <button type="button" className="btn-primario" onClick={onCerrar}>
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};

const renderIndicadorDeuda = (monto, visible) => {
  const deuda = Number(monto || 0);
  if (deuda <= 0) return <span className="estado-deuda-sin">Sin deuda</span>;

  let claseColor = "punto-deuda--verde";
  if (deuda > 500000) claseColor = "punto-deuda--rojo";
  else if (deuda > 300000) claseColor = "punto-deuda--naranja";
  else if (deuda > 150000) claseColor = "punto-deuda--amarillo";

  return (
    <span
      className="estado-deuda-con-punto"
      title={visible ? `Deuda: $${deuda}` : "Monto oculto"}
    >
      {visible ? (
        <span>${deuda.toLocaleString("es-AR")}</span>
      ) : (
        <span className="deuda-oculta">•••</span>
      )}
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
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e) =>
    setCliente({ ...cliente, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombreLimpio = String(cliente.Nombre || "").trim();
    if (!nombreLimpio) {
      setMensaje({ tipo: "error", texto: "Ingresá un nombre de cliente." });
      return;
    }

    setGuardando(true);
    try {
      const responseExistente = await fetch("http://localhost:3000/clientes");
      if (!responseExistente.ok) {
        throw new Error(
          `Error al consultar clientes (${responseExistente.status})`,
        );
      }
      const dataClientes = await responseExistente.json();
      const listaClientes = Array.isArray(dataClientes) ? dataClientes : [];

      const clienteExiste = listaClientes.some(
        (c) =>
          String(c.Nombre || "")
            .trim()
            .toLowerCase() === nombreLimpio.toLowerCase(),
      );

      if (clienteExiste) {
        setMensaje({
          tipo: "error",
          texto: "Ya existe un cliente con ese nombre.",
        });
        setTimeout(() => setMensaje(null), 2500);
        return;
      }

      const payload = {
        Nombre: nombreLimpio,
        Telefono: String(cliente.Telefono || "").trim(),
        Direccion: String(cliente.Direccion || "").trim(),
      };

      const response = await fetch("http://localhost:3000/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let detalle = "";
        try {
          const errJson = await response.json();
          detalle = errJson?.message || errJson?.error || "";
        } catch {
          detalle = await response.text().catch(() => "");
        }
        if (response.status === 409) {
          setMensaje({
            tipo: "error",
            texto: detalle || "Ya existe un cliente con ese nombre.",
          });
          return;
        }
        throw new Error(detalle || `HTTP error! Status: ${response.status}`);
      }

      setMensaje({ tipo: "ok", texto: "Cliente ingresado correctamente." });
      setCliente({ Nombre: "", Telefono: "", Direccion: "" });

      setTimeout(() => {
        setMensaje(null);
        onGuardado();
      }, 900);
    } catch (error) {
      console.error("Error durante el POST de cliente:", error);
      setMensaje({
        tipo: "error",
        texto: error?.message || "No se pudo guardar el cliente.",
      });
    } finally {
      setGuardando(false);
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
            className={`form-cliente-mensaje ${mensaje.tipo === "ok" ? "form-cliente-mensaje--ok" : "form-cliente-mensaje--error"}`}
          >
            {mensaje.texto}
          </div>
        )}
        <div className="form-cliente-acciones">
          <button type="button" className="btn-secundario" onClick={onVolver}>
            Volver
          </button>
          <button type="submit" className="btn-primario" disabled={guardando}>
            {guardando ? "Guardando..." : "Agregar"}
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
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (selectedCliente) {
      setCliente({
        Nombre: selectedCliente.Nombre || "",
        Telefono: selectedCliente.Telefono || "",
        Direccion: selectedCliente.Direccion || "",
      });
      setMensaje(null);
    }
  }, [selectedCliente]);

  const handleChange = (e) =>
    setCliente((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCliente?.ClienteID) {
      setMensaje({ tipo: "error", texto: "No hay un cliente seleccionado." });
      return;
    }

    const nombreLimpio = String(cliente.Nombre || "").trim();
    if (!nombreLimpio) {
      setMensaje({ tipo: "error", texto: "El nombre es obligatorio." });
      return;
    }

    setGuardando(true);
    setMensaje(null);

    try {
      const responseClientes = await fetch("http://localhost:3000/clientes");
      if (responseClientes.ok) {
        const dataClientes = await responseClientes.json();
        const lista = Array.isArray(dataClientes) ? dataClientes : [];
        const nombreRepetido = lista.some(
          (c) =>
            Number(c.ClienteID) !== Number(selectedCliente.ClienteID) &&
            String(c.Nombre || "")
              .trim()
              .toLowerCase() === nombreLimpio.toLowerCase(),
        );

        if (nombreRepetido) {
          setMensaje({ tipo: "error", texto: "Ese cliente ya existe." });
          setTimeout(() => setMensaje(null), 2000);
          return;
        }
      }

      const payload = {
        Nombre: nombreLimpio,
        Telefono: String(cliente.Telefono || "").trim(),
        Direccion: String(cliente.Direccion || "").trim(),
      };

      const response = await fetch(
        `http://localhost:3000/clientes/${selectedCliente.ClienteID}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        let detalle = "";
        try {
          const errJson = await response.json();
          detalle = errJson?.message || errJson?.error || "";
        } catch {
          detalle = await response.text().catch(() => "");
        }
        throw new Error(detalle || `HTTP error! Status: ${response.status}`);
      }

      setMensaje({ tipo: "ok", texto: "Cliente actualizado correctamente." });
      setTimeout(() => {
        setMensaje(null);
        onGuardado();
      }, 900);
    } catch (error) {
      console.error("Error durante la actualización del cliente:", error);
      setMensaje({
        tipo: "error",
        texto: error?.message || "No se pudo actualizar el cliente.",
      });
    } finally {
      setGuardando(false);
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
            className={`form-cliente-mensaje ${mensaje.tipo === "ok" ? "form-cliente-mensaje--ok" : "form-cliente-mensaje--error"}`}
          >
            {mensaje.texto}
          </div>
        )}
        <div className="form-cliente-acciones">
          <button type="button" className="btn-secundario" onClick={onVolver}>
            Volver
          </button>
          <button type="submit" className="btn-primario" disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
};

const VistaCobrarCliente = ({
  selectedCliente,
  onVolver,
  mostrarConfirmacion,
}) => {
  const [metodoPago, setMetodoPago] = useState("");
  const [valorIngresado, setValorIngresado] = useState("");
  const [datosMercaderia, setDatosMercaderia] = useState([]);
  const [ajustesPendientes, setAjustesPendientes] = useState([]);
  const [facturandoArca, setFacturandoArca] = useState(false);
  const [estadoArca, setEstadoArca] = useState(null);

  const calcularTotal = () => {
    const totalMercaderia = datosMercaderia.reduce((acum, m) => {
      const precio = parseFloat(m.precio) || 0;
      const cantidad = parseFloat(m.cantidad) || 0;
      return acum + precio * cantidad;
    }, 0);

    const totalAjustes = ajustesPendientes.reduce((acum, a) => {
      const monto = parseFloat(a.monto) || 0;
      return a.tipo === "pago_a_cuenta" ? acum - monto : acum + monto;
    }, 0);

    return redondear2(Math.max(0, totalMercaderia + totalAjustes));
  };

  const fetchData = useCallback(async () => {
    if (!selectedCliente) return;
    try {
      const clienteID = selectedCliente.ClienteID;
      const [resMerc, resAjustes] = await Promise.all([
        fetch(
          `http://localhost:3000/cliente_mercaderia/mercaderias/${clienteID}`,
        ),
        fetch(`http://localhost:3000/cliente_ajustes/${clienteID}/pendiente`),
      ]);

      const dataMerc = resMerc.ok ? await resMerc.json() : [];
      setDatosMercaderia(Array.isArray(dataMerc) ? dataMerc : []);

      if (resAjustes.ok) {
        const dataAjustes = await resAjustes.json();
        setAjustesPendientes(
          Array.isArray(dataAjustes?.items)
            ? dataAjustes.items
            : Array.isArray(dataAjustes)
              ? dataAjustes
              : [],
        );
      } else {
        setAjustesPendientes([]);
      }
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          total: redondear2(monto),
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
      await axios
        .patch(
          `http://localhost:3000/cliente_ajustes/${clienteID}/aplicar-todos`,
        )
        .catch(() => null);
      await procesarCaja(medioUsado, redondear2(valor), obtenerFechaActual);

      setDatosMercaderia([]);
      setAjustesPendientes([]);
      setValorIngresado("");
      setMetodoPago("");

      await facturarEnArcaSiCorresponde(medioUsado, valor);
      mostrarConfirmacion(
        `Se cobraron $${valor} en ${medioUsado.toUpperCase()}.`,
      );
    } catch (error) {
      console.error("Error al procesar el cobro total:", error);
    }
  };

  const ejecutarCobroParcial = async (valor) => {
    const clienteID = selectedCliente.ClienteID;
    const medioUsado = metodoPago;
    const deudaActual = calcularTotal();
    const restoRedondeado = redondear2(Math.max(0, deudaActual - valor));
    const fecha = obtenerFechaActual();

    try {
      const idsParaEliminar = [];
      const usoPorCodigo = {};
      const cacheIDsPorCodigo = {};
      let acumulado = 0;

      for (const item of datosMercaderia) {
        if (acumulado >= valor) break;
        const precio = parseFloat(item.precio) || 0;
        const cantidad = parseFloat(item.cantidad) || 0;
        const subtotalItem = redondear2(precio * cantidad);
        if (subtotalItem <= 0) continue;

        acumulado = redondear2(acumulado + subtotalItem);

        if (item.id) {
          idsParaEliminar.push(Number(item.id));
        } else if (item.codigo) {
          const codigo = item.codigo;
          usoPorCodigo[codigo] = (usoPorCodigo[codigo] || 0) + 1;
          if (!cacheIDsPorCodigo[codigo]) {
            try {
              const response = await axios.get(
                `http://localhost:3000/cliente_mercaderia/${clienteID}/mercaderias/${encodeURIComponent(codigo)}/ids`,
              );
              cacheIDsPorCodigo[codigo] = Array.isArray(response.data)
                ? response.data
                : [];
            } catch {
              cacheIDsPorCodigo[codigo] = [];
            }
          }
          const idSel = cacheIDsPorCodigo[codigo][usoPorCodigo[codigo] - 1];
          if (idSel) idsParaEliminar.push(Number(idSel));
        }
      }

      for (const idEliminar of [...new Set(idsParaEliminar.filter(Boolean))]) {
        await axios.delete(
          `http://localhost:3000/cliente_mercaderia/${idEliminar}`,
        );
      }

      await axios
        .patch(
          `http://localhost:3000/cliente_ajustes/${clienteID}/aplicar-todos`,
        )
        .catch(() => null);

      await procesarCaja(medioUsado, redondear2(valor), obtenerFechaActual);
      setValorIngresado("");

      if (restoRedondeado > 0) {
        await axios.post("http://localhost:3000/cliente_ajustes", {
          ClienteID: clienteID,
          fecha,
          tipo: "credito_pendiente",
          monto: restoRedondeado,
          observacion: `Resto del pago efectuado el ${formatearFechaDDMMAAAA(fecha)}`,
        });
      }

      setMetodoPago("");
      await fetchData();
      await facturarEnArcaSiCorresponde(medioUsado, valor);
      mostrarConfirmacion(
        `Se cobraron $${valor} en ${medioUsado.toUpperCase()}.`,
      );
    } catch (error) {
      console.error("Error al procesar el cobro parcial:", error);
    }
  };

  const handleCobrar = async (valor) => {
    const monto = parseFloat(String(valor).replace(",", "."));
    const deudaActual = calcularTotal();
    if (!metodoPago || Number.isNaN(monto) || monto <= 0) {
      return;
    }
    if (monto > deudaActual) {
      window.alert("El importe ingresado es mayor a la deuda.");
      return;
    }

    if (redondear2(monto) === deudaActual) {
      await ejecutarCobroTotal(monto);
    } else {
      await ejecutarCobroParcial(monto);
    }
  };

  const deudaTotal = calcularTotal();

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
              <tr key={`m-${mercaderia.id ?? index}`}>
                <td>{formatearFechaDDMMAAAA(mercaderia.fecha)}</td>
                <td>
                  {formatearTextoConFechas(mercaderia.Nombre)} (
                  {parseFloat(mercaderia.cantidad)
                    .toString()
                    .replace(/\.00$/, "")}
                  )
                </td>
                <td>${redondear2(mercaderia.precio * mercaderia.cantidad)}</td>
              </tr>
            ))}
            {ajustesPendientes.map((ajuste) => (
              <tr key={`a-${ajuste.id}`}>
                <td>{formatearFechaDDMMAAAA(ajuste.fecha)}</td>
                <td>
                  {formatearTextoConFechas(ajuste.observacion) ||
                    "Ajuste / resto de pago pendiente"}
                </td>
                <td>
                  {ajuste.tipo === "pago_a_cuenta" ? "-" : "+"}$
                  {redondear2(ajuste.monto)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="cobranza-card">
          <h4 className="cobranza-total">Deuda Total: $ {deudaTotal}</h4>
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
              disabled={deudaTotal === 0 || !metodoPago || facturandoArca}
              onClick={() => handleCobrar(deudaTotal)}
            >
              {facturandoArca
                ? "Facturando en ARCA..."
                : `Cobrar total: $ ${deudaTotal}`}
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
              disabled={!valorIngresado || !metodoPago || facturandoArca}
              onClick={() => handleCobrar(valorIngresado)}
            >
              {facturandoArca
                ? "Facturando en ARCA..."
                : `Cobrar: $ ${valorIngresado || 0}`}
            </button>

            {estadoArca && (
              <p
                className={`arca-mensaje ${estadoArca.tipo === "ok" ? "arca-mensaje--ok" : "arca-mensaje--error"}`}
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
  const [clientesVisibles, setClientesVisibles] = useState({});
  const [busqueda, setBusqueda] = useState("");
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [subvista, setSubvista] = useState("lista");
  const [refresh, setRefresh] = useState(false);
  const [confirmacionCobro, setConfirmacionCobro] = useState(null);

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
        if (!response.ok)
          throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();
        const listaClientes = Array.isArray(data) ? data : [];
        setClientes(listaClientes);

        const entradasDeuda = await Promise.all(
          listaClientes.map(async (c) => {
            try {
              const [resMerc, resAjustes] = await Promise.all([
                fetch(
                  `http://localhost:3000/cliente_mercaderia/mercaderias/${c.ClienteID}`,
                ),
                fetch(
                  `http://localhost:3000/cliente_ajustes/${c.ClienteID}/pendiente`,
                ),
              ]);

              const items = resMerc.ok ? await resMerc.json() : [];
              const totalMerc = Array.isArray(items)
                ? items.reduce(
                    (acc, item) =>
                      acc +
                      (parseFloat(item.precio) || 0) *
                        (parseFloat(item.cantidad) || 0),
                    0,
                  )
                : 0;

              let totalAjustes = 0;
              if (resAjustes.ok) {
                const dataAjustes = await resAjustes.json();
                const listaAjustes = Array.isArray(dataAjustes?.items)
                  ? dataAjustes.items
                  : Array.isArray(dataAjustes)
                    ? dataAjustes
                    : [];
                totalAjustes = listaAjustes.reduce((acc, a) => {
                  const monto = parseFloat(a.monto) || 0;
                  return a.tipo === "pago_a_cuenta" ? acc - monto : acc + monto;
                }, 0);
              }

              return [
                c.ClienteID,
                redondear2(Math.max(0, totalMerc + totalAjustes)),
              ];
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

  const toggleVerCliente = (e, clienteId) => {
    e.stopPropagation();
    setClientesVisibles((prev) => ({
      ...prev,
      [clienteId]: !prev[clienteId],
    }));
  };

  const handleEliminarCliente = async () => {
    if (!clienteSeleccionado) return;
    try {
      const countResponse = await fetch(
        `http://localhost:3000/cliente_mercaderia/count/${clienteSeleccionado.ClienteID}`,
      );
      if (!countResponse.ok) return;
      const { count } = await countResponse.json();
      const deudaActual = deudasPorCliente[clienteSeleccionado.ClienteID] ?? 0;

      if (count > 0 || deudaActual > 0) return;

      const deleteResponse = await fetch(
        `http://localhost:3000/clientes/${clienteSeleccionado.ClienteID}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        },
      );
      if (!deleteResponse.ok) return;

      setClientes((prev) =>
        prev.filter((c) => c.ClienteID !== clienteSeleccionado.ClienteID),
      );
      setClienteSeleccionado(null);
    } catch (error) {
      console.error("Error durante la eliminación:", error);
    }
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
      <ModalConfirmacion
        mensaje={confirmacionCobro}
        onCerrar={() => setConfirmacionCobro(null)}
      />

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
          mostrarConfirmacion={setConfirmacionCobro}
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
                  const visible = Boolean(clientesVisibles[cliente.ClienteID]);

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
                        <span className="celda-estado-deuda">
                          {renderIndicadorDeuda(deuda, visible)}
                          <button
                            type="button"
                            className="clientes-btn--ojo-fila"
                            onClick={(e) =>
                              toggleVerCliente(e, cliente.ClienteID)
                            }
                            title={
                              visible
                                ? "Ocultar monto de este cliente"
                                : "Ver monto de este cliente"
                            }
                            aria-label={
                              visible
                                ? "Ocultar monto de este cliente"
                                : "Ver monto de este cliente"
                            }
                          >
                            <IconoOjo abierto={visible} />
                          </button>
                        </span>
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
