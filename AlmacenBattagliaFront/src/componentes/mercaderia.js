import React, { useEffect, useState } from "react";

const ESTILOS_MERCADERIA = `
  * {
    box-sizing: border-box;
  }

  .mercaderia-page {
    max-width: 1360px;
    margin: 0 auto;
    padding: 18px 24px 36px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1e293b;
    background-color: #f8fafc;
    min-height: 100vh;
  }

  .volver-inicio-btn {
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

  .volver-inicio-btn:hover {
    background-color: #e2e8f0;
    border-color: #94a3b8;
  }

  .mercaderia-header {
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

  .toolbar-mercaderia {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    background-color: #ffffff;
    padding: 16px 18px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    margin-bottom: 20px;
  }

  .btn-accion {
    padding: 10px 16px;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: filter 0.15s ease, opacity 0.15s ease;
  }

  .btn-accion:hover:not(:disabled) {
    filter: brightness(1.07);
  }

  .btn-accion:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .btn-agregar {
    background-color: #16a34a;
    color: #ffffff;
  }

  .btn-editar {
    background-color: #2563eb;
    color: #ffffff;
  }

  .input-buscar-mercaderia {
    flex: 1 1 260px;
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

  .input-buscar-mercaderia:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .tabla-mercaderia-wrapper {
    background-color: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    overflow-x: auto;
  }

  .tabla-mercaderia {
    width: 100%;
    border-collapse: collapse;
  }

  .tabla-mercaderia th {
    background-color: #1e293b;
    color: #ffffff;
    padding: 13px 14px;
    text-align: left;
    font-size: 15px;
    font-weight: 600;
  }

  .tabla-mercaderia th.col-num,
  .tabla-mercaderia td.col-num {
    text-align: right;
  }

  .tabla-mercaderia td {
    padding: 12px 14px;
    font-size: 16px;
    color: #1e293b;
    border-bottom: 1px solid #e2e8f0;
    cursor: pointer;
  }

  .tabla-mercaderia tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }

  .tabla-mercaderia tbody tr:hover {
    background-color: #eff6ff;
  }

  .tabla-mercaderia tbody tr.fila-seleccionada {
    background-color: #dbeafe;
    font-weight: 600;
  }

  /* Modal / Overlay */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 40;
  }

  .modal-card {
    width: 100%;
    max-width: 540px;
    background-color: #ffffff;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 20px 40px rgba(15, 23, 42, 0.25);
    overflow: hidden;
  }

  .modal-header-agregar {
    margin: 0;
    padding: 16px 20px;
    background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
    color: #ffffff;
    font-size: 22px;
    font-weight: 700;
    text-align: center;
  }

  .modal-header-editar {
    margin: 0;
    padding: 16px 20px;
    background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%);
    color: #ffffff;
    font-size: 22px;
    font-weight: 700;
    text-align: center;
  }

  .modal-body {
    padding: 20px;
  }

  .campo-form {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
    font-size: 15px;
    font-weight: 600;
    color: #334155;
  }

  .campo-form input {
    width: 100%;
    padding: 10px 12px;
    font-size: 16px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    outline: none;
  }

  .campo-form input:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .alerta-form {
    padding: 10px 12px;
    border-radius: 8px;
    margin-bottom: 14px;
    font-size: 15px;
    font-weight: 600;
    text-align: center;
  }

  .alerta-form--ok {
    background-color: #dcfce7;
    color: #14532d;
    border: 1px solid #86efac;
  }

  .alerta-form--error {
    background-color: #fee2e2;
    color: #7f1d1d;
    border: 1px solid #fca5a5;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 18px;
  }

  .btn-cancelar {
    padding: 10px 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #f1f5f9;
    color: #334155;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-cancelar:hover {
    background-color: #e2e8f0;
  }

  .btn-confirmar {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background-color: #1d4ed8;
    color: #ffffff;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-confirmar:hover {
    background-color: #1e40af;
  }
`;

const ModalAgregarMercaderia = ({ onClose, onGuardado }) => {
  const [form, setForm] = useState({
    codigo: "",
    Nombre: "",
    Precio: "",
  });
  const [costo, setCosto] = useState("");
  const [mensaje, setMensaje] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCostoChange = (e) => {
    const nuevoCosto = e.target.value;
    setCosto(nuevoCosto);

    if (nuevoCosto !== "" && !Number.isNaN(parseFloat(nuevoCosto))) {
      const precioSugerido = Math.round(parseFloat(nuevoCosto) * 1.3);
      setForm((prev) => ({ ...prev, Precio: String(precioSugerido) }));
    } else {
      setForm((prev) => ({ ...prev, Precio: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);

    try {
      const verificar = await fetch("http://localhost:3000/mercaderia");
      if (verificar.ok) {
        const lista = await verificar.json();
        const existe = lista.some(
          (item) => String(item.codigo) === String(form.codigo).trim(),
        );
        if (existe) {
          setMensaje({ tipo: "error", texto: "❌ El código ya existe" });
          return;
        }
      }

      const payload = {
        codigo: String(form.codigo).trim(),
        Nombre: String(form.Nombre).trim(),
        Precio: Number(form.Precio),
      };

      const response = await fetch("http://localhost:3000/mercaderia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      setForm({ codigo: "", Nombre: "", Precio: "" });
      setCosto("");
      setMensaje({
        tipo: "ok",
        texto: "✅ Producto agregado exitosamente",
      });

      setTimeout(() => {
        onGuardado();
      }, 600);
    } catch (error) {
      console.error("Error al agregar mercadería:", error);
      setMensaje({
        tipo: "error",
        texto: "❌ No se pudo guardar el producto",
      });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2 className="modal-header-agregar">Agregar Mercadería</h2>
        <div className="modal-body">
          {mensaje && (
            <div
              className={`alerta-form ${
                mensaje.tipo === "ok" ? "alerta-form--ok" : "alerta-form--error"
              }`}
            >
              {mensaje.texto}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="campo-form">
              Código
              <input
                type="text"
                name="codigo"
                value={form.codigo}
                onChange={handleChange}
                required
              />
            </label>

            <label className="campo-form">
              Nombre
              <input
                type="text"
                name="Nombre"
                value={form.Nombre}
                onChange={handleChange}
                required
              />
            </label>

            <label className="campo-form">
              Costo (sugiere +30%)
              <input
                type="number"
                step="any"
                value={costo}
                onChange={handleCostoChange}
                placeholder="Ingrese costo"
              />
            </label>

            <label className="campo-form">
              Precio a la venta
              <input
                type="number"
                name="Precio"
                step="any"
                value={form.Precio}
                onChange={handleChange}
                required
              />
            </label>

            <div className="modal-actions">
              <button type="button" className="btn-cancelar" onClick={onClose}>
                Volver
              </button>
              <button type="submit" className="btn-confirmar">
                Agregar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const ModalEditarMercaderia = ({
  productoSeleccionado,
  onClose,
  onGuardado,
}) => {
  const [form, setForm] = useState({
    codigo: "",
    Nombre: "",
    Precio: "",
  });
  const [costo, setCosto] = useState("");
  const [alerta, setAlerta] = useState(null);

  useEffect(() => {
    if (productoSeleccionado) {
      setForm({
        codigo: productoSeleccionado.codigo || "",
        Nombre: productoSeleccionado.Nombre || "",
        Precio: productoSeleccionado.Precio ?? "",
      });
      setCosto("");
    }
  }, [productoSeleccionado]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCostoChange = (e) => {
    const nuevoCosto = e.target.value;
    setCosto(nuevoCosto);

    if (nuevoCosto !== "" && !Number.isNaN(parseFloat(nuevoCosto))) {
      const precioSugerido = Math.round(parseFloat(nuevoCosto) * 1.35);
      setForm((prev) => ({ ...prev, Precio: String(precioSugerido) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlerta(null);

    try {
      const response = await fetch(
        `http://localhost:3000/mercaderia/${productoSeleccionado.codigo}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            Nombre: String(form.Nombre).trim(),
            Precio: Number(form.Precio),
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      setAlerta({
        tipo: "ok",
        texto: "¡Producto actualizado correctamente!",
      });

      setTimeout(() => {
        onGuardado();
      }, 350);
    } catch (error) {
      console.error("Error al actualizar mercadería:", error);
      setAlerta({
        tipo: "error",
        texto: "Error al actualizar el producto.",
      });
    }
  };

  if (!productoSeleccionado) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2 className="modal-header-editar">
          Cambiar {productoSeleccionado.Nombre}
        </h2>
        <div className="modal-body">
          {alerta && (
            <div
              className={`alerta-form ${
                alerta.tipo === "ok" ? "alerta-form--ok" : "alerta-form--error"
              }`}
            >
              {alerta.texto}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="campo-form">
              Nombre
              <input
                type="text"
                name="Nombre"
                value={form.Nombre}
                onChange={handleChange}
                required
              />
            </label>

            <label className="campo-form">
              Costo (sugiere +35%)
              <input
                type="number"
                step="any"
                value={costo}
                onChange={handleCostoChange}
                placeholder="Ingrese costo para sugerir precio"
              />
            </label>

            <label className="campo-form">
              Precio nuevo para la venta
              <input
                type="number"
                name="Precio"
                step="any"
                value={form.Precio}
                onChange={handleChange}
                required
              />
            </label>

            <div className="modal-actions">
              <button type="button" className="btn-cancelar" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn-confirmar">
                Guardar Cambios
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const Mercaderia = ({ handleBackInicio }) => {
  const [productos, setProductos] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [modalActivo, setModalActivo] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const styleId = "estilos-mercaderia-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_MERCADERIA;
      document.head.appendChild(styleEl);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:3000/mercaderia");
        if (!response.ok) throw new Error("Error de red");
        const data = await response.json();
        const productosFiltrados = data.filter(
          (p) => p.Nombre !== "-" && !p.Nombre?.startsWith("Resto del pago"),
        );
        setProductos(productosFiltrados);
      } catch (error) {
        console.error("Error durante la solicitud:", error);
      }
    };
    fetchData();
  }, [refresh]);

  const productosFiltrados = (() => {
    const lista =
      busqueda.trim() === ""
        ? productos
        : productos.filter((p) =>
            p.Nombre?.toLowerCase().includes(busqueda.toLowerCase()),
          );
    return [...lista].sort((a, b) =>
      String(a.Nombre || "").localeCompare(String(b.Nombre || "")),
    );
  })();

  const cerrarModalYRefrescar = () => {
    setModalActivo(null);
    setProductoSeleccionado(null);
    setRefresh((prev) => !prev);
  };

  return (
    <div className="mercaderia-page">
      {modalActivo === "agregar" && (
        <ModalAgregarMercaderia
          onClose={() => setModalActivo(null)}
          onGuardado={cerrarModalYRefrescar}
        />
      )}

      {modalActivo === "editar" && productoSeleccionado && (
        <ModalEditarMercaderia
          productoSeleccionado={productoSeleccionado}
          onClose={() => setModalActivo(null)}
          onGuardado={cerrarModalYRefrescar}
        />
      )}

      <button
        type="button"
        onClick={handleBackInicio}
        className="volver-inicio-btn"
      >
        ← Volver
      </button>

      <h2 className="mercaderia-header">Mercadería</h2>

      <div className="toolbar-mercaderia">
        <button
          type="button"
          onClick={() => setModalActivo("agregar")}
          className="btn-accion btn-agregar"
        >
          + Agregar
        </button>

        <button
          type="button"
          onClick={() => setModalActivo("editar")}
          className="btn-accion btn-editar"
          disabled={!productoSeleccionado}
        >
          Editar Producto
        </button>

        <input
          type="text"
          placeholder="Buscar por nombre..."
          className="input-buscar-mercaderia"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="tabla-mercaderia-wrapper">
        <table className="tabla-mercaderia">
          <thead>
            <tr>
              <th style={{ width: "18%" }}>Código</th>
              <th style={{ width: "48%" }}>Nombre</th>
              <th className="col-num" style={{ width: "17%" }}>
                Costo estimado
              </th>
              <th className="col-num" style={{ width: "17%" }}>
                Precio a la venta
              </th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map((producto) => {
              const estaSeleccionado =
                productoSeleccionado?.codigo === producto.codigo;
              const costoEstimado = (
                (Number(producto.Precio || 0) * 100) /
                135
              ).toFixed(2);

              return (
                <tr
                  key={producto.codigo}
                  className={estaSeleccionado ? "fila-seleccionada" : ""}
                  onClick={() => setProductoSeleccionado(producto)}
                >
                  <td>{producto.codigo}</td>
                  <td>{producto.Nombre}</td>
                  <td className="col-num">$ {costoEstimado}</td>
                  <td className="col-num">$ {producto.Precio}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Mercaderia;
