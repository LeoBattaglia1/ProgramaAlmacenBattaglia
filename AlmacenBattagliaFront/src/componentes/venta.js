import React, { useState, useEffect } from "react";
import { obtenerFechaActual, procesarCaja } from "./funciones";

const ESTILOS_VENTAS = `
  * {
    box-sizing: border-box;
  }

  .ventas-container {
    max-width: 1360px;
    margin: 0 auto;
    padding: 18px 24px 36px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1e293b;
    background-color: #f8fafc;
    min-height: 100vh;
  }

  .volverInicioV {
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

  .volverInicioV:hover {
    background-color: #e2e8f0;
    border-color: #94a3b8;
  }

  .ventas-container h1 {
    margin: 0 0 20px;
    padding: 16px 24px;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    border-radius: 12px;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-align: left;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  }

  .buscador-container {
    position: relative;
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

  .buscador-input-group {
    position: relative;
    flex: 1 1 210px;
    min-width: 180px;
  }

  .buscador-container input[type="text"] {
    width: 100%;
    padding: 11px 14px;
    font-size: 15px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
  }

  .buscador-container input[type="text"]:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .contador-productos {
    margin: 0 0 0 auto;
    padding: 8px 14px;
    background-color: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 700;
    white-space: nowrap;
  }

  .sugerencias-nombres {
    list-style: none;
    padding: 6px 0;
    margin: 4px 0 0;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
    max-height: 240px;
    overflow-y: auto;
    z-index: 30;
  }

  .sugerencias-nombres li {
    padding: 10px 14px;
    font-size: 15px;
    color: #1e293b;
    cursor: pointer;
    text-align: left;
    border-bottom: 1px solid #f1f5f9;
    transition: background-color 0.12s ease;
  }

  .sugerencias-nombres li:last-child {
    border-bottom: none;
  }

  .sugerencias-nombres li:hover {
    background-color: #eff6ff;
    color: #1d4ed8;
  }

  .ventas-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(290px, 1fr);
    gap: 20px;
    align-items: start;
  }

  .tabla-ventas-wrapper {
    background-color: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    overflow-x: auto;
  }

  .tabla-ventas {
    width: 100%;
    border-collapse: collapse;
  }

  .tabla-ventas th {
    background-color: #2563eb;
    color: #ffffff;
    padding: 13px 12px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  .tabla-ventas td {
    padding: 11px 12px;
    font-size: 16px;
    color: #1e293b;
    text-align: center;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: middle;
  }

  .tabla-ventas tbody tr:nth-child(even) {
    background-color: #f8fafc;
  }

  .tabla-ventas tbody tr:hover {
    background-color: #eff6ff;
  }

  .tabla-ventas input[type="number"] {
    width: 72px;
    padding: 6px 8px;
    font-size: 15px;
    font-weight: 600;
    text-align: center;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    background-color: #ffffff;
  }

  .sacarProducto {
    background-color: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    border-radius: 6px;
    width: 32px;
    height: 32px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .sacarProducto:hover {
    background-color: #dc2626;
    color: #ffffff;
  }

  .panel-cobro-columna {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .parte-dos {
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  }

  .parte-dos .total-banner {
    margin: 0;
    padding: 18px 16px;
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    color: #ffffff;
    font-size: 28px;
    font-weight: 800;
    text-align: center;
    letter-spacing: 0.3px;
  }

  .button-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px;
  }

  .button-container button {
    width: 100%;
    padding: 13px 16px;
    margin: 0;
    border: none;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.1s ease, filter 0.15s ease, opacity 0.15s ease;
  }

  .button-container button:hover:not(:disabled) {
    filter: brightness(1.07);
  }

  .button-container button:active:not(:disabled) {
    transform: scale(0.99);
  }

  .button-container button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .button-container button:nth-child(1) {
    background-color: #1d4ed8;
    color: #ffffff;
  }

  .button-container button:nth-child(2) {
    background-color: #ea580c;
    color: #ffffff;
  }

  .button-container button:nth-child(3) {
    background-color: #0f172a;
    color: #ffffff;
  }

  .arca-mensaje {
    margin: 0 16px 16px;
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

  .tabla-clientes {
    background-color: #ffffff;
    color: #1e293b;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 16px;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  }

  .tabla-clientes h2 {
    margin: 0 0 12px;
    padding: 0;
    font-size: 18px;
    font-weight: 700;
    color: #0f172a;
  }

  .tabla-clientes .buscador-cliente-fiado {
    width: 100%;
    padding: 10px 12px;
    margin-bottom: 10px;
    font-size: 14px;
    color: #0f172a;
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    outline: none;
  }

  .tabla-clientes .buscador-cliente-fiado:focus {
    background-color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .tabla-clientes .btn-guardar-fiado {
    width: 100%;
    padding: 11px 12px;
    margin: 0 0 12px;
    border: none;
    border-radius: 10px;
    background-color: #16a34a;
    color: #ffffff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.15s ease, opacity 0.15s ease;
  }

  .tabla-clientes .btn-guardar-fiado:hover:not(:disabled) {
    background-color: #15803d;
  }

  .tabla-clientes .btn-guardar-fiado:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .tabla-clientes .lista-clientes-scroll {
    max-height: 260px;
    overflow-y: auto;
  }

  .tabla-clientes table {
    width: 100%;
    border-collapse: collapse;
  }

  .tabla-clientes tr {
    border-bottom: 1px solid #f1f5f9;
  }

  .tabla-clientes td {
    padding: 8px 6px;
    font-size: 15px;
  }

  .tabla-clientes label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    width: 100%;
  }

  .modal-arca-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.58);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 9999;
  }

  .modal-arca-box {
    width: 100%;
    max-width: 440px;
    background-color: #ffffff;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25);
  }

  .modal-arca-top {
    padding: 14px 20px;
    font-size: 18px;
    font-weight: 700;
    color: #ffffff;
    background: #d97706;
  }

  .modal-arca-content {
    padding: 20px;
    font-size: 16px;
    line-height: 1.55;
    color: #1e293b;
  }

  .modal-arca-resumen {
    margin-top: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    justify-content: space-between;
    font-size: 16px;
  }

  .modal-arca-aviso {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 8px;
    background: #fef3c7;
    border: 1px solid #f59e0b;
    color: #92400e;
    font-size: 14px;
    font-weight: 600;
  }

  .modal-arca-footer {
    padding: 0 20px 18px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }

  .btn-modal-cancelar {
    padding: 11px 18px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #e2e8f0;
    color: #1e293b;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-modal-confirmar-arca {
    padding: 11px 20px;
    border: none;
    border-radius: 8px;
    background-color: #dc2626;
    color: #ffffff;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .btn-modal-confirmar-arca:disabled,
  .btn-modal-cancelar:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 960px) {
    .ventas-layout {
      grid-template-columns: 1fr;
    }

    .contador-productos {
      margin-left: 0;
    }
  }
`;

const redondear2 = (n) => Number(Number(n || 0).toFixed(2));

const esItemLibre = (producto) =>
  Boolean(producto?.esLibre) ||
  producto?.Nombre === "-" ||
  String(producto?.codigo || "").startsWith("LIBRE-");

const Ventas = ({ handleBackInicio }) => {
  const [busquedaCodigo, setBusquedaCodigo] = useState("");
  const [busquedaNombre, setBusquedaNombre] = useState("");
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [precioIngresado, setPrecioIngresado] = useState("");
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [sugerenciasNombres, setSugerenciasNombres] = useState([]);
  const [todosLosProductos, setTodosLosProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [mostrarClientes, setMostrarClientes] = useState(false);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState(null);
  const [facturandoArca, setFacturandoArca] = useState(false);
  const [estadoArca, setEstadoArca] = useState(null);
  const [guardandoCuenta, setGuardandoCuenta] = useState(false);
  const [mostrarModalArca, setMostrarModalArca] = useState(false);

  useEffect(() => {
    const styleId = "estilos-ventas-unificado";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = ESTILOS_VENTAS;
      document.head.appendChild(styleEl);
    }
  }, []);

  useEffect(() => {
    if (mostrarClientes) {
      const obtenerClientes = async () => {
        try {
          const response = await fetch("http://localhost:3000/clientes");
          if (response.ok) {
            const data = await response.json();
            setClientes(Array.isArray(data) ? data : []);
          } else {
            console.error("Error al obtener clientes:", response.status);
          }
        } catch (error) {
          console.error("Error al obtener clientes:", error.message);
        }
      };

      obtenerClientes();
    } else {
      setBusquedaCliente("");
    }
  }, [mostrarClientes]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `http://localhost:3000/mercaderia/codigo/${encodeURIComponent(busquedaCodigo.trim())}`,
        );
        if (response.ok) {
          const producto = await response.json();
          handleAgregarProducto({ ...producto, cantidad: 1, esLibre: false });
          setBusquedaCodigo("");
        } else if (response.status !== 404) {
          console.error(
            `Error de red: ${response.status} - ${response.statusText}`,
          );
        }
      } catch (error) {
        console.error("Error durante la solicitud:", error);
      }
    };

    if (busquedaCodigo.trim() !== "") {
      fetchData();
    }
  }, [busquedaCodigo]);

  useEffect(() => {
    const fetchTodosLosProductos = async () => {
      try {
        const response = await fetch("http://localhost:3000/mercaderia");
        if (response.ok) {
          const productos = await response.json();
          const productosFiltrados = (
            Array.isArray(productos) ? productos : []
          ).filter(
            (producto) =>
              producto.Nombre !== "-" &&
              !String(producto.Nombre || "").startsWith("Resto de un pago") &&
              !String(producto.Nombre || "").startsWith("Resto del pago") &&
              !String(producto.codigo || "").startsWith("LIBRE-"),
          );
          setTodosLosProductos(productosFiltrados);
        } else {
          console.error(
            `Error de red: ${response.status} - ${response.statusText}`,
          );
        }
      } catch (error) {
        console.error("Error durante la solicitud:", error);
      }
    };

    fetchTodosLosProductos();
  }, []);

  useEffect(() => {
    if (mostrarSugerencias) {
      const q = busquedaNombre.trim().toLowerCase();
      const sugerencias = todosLosProductos
        .filter(
          (producto) =>
            producto.Nombre && producto.Nombre.toLowerCase().includes(q),
        )
        .map((producto) => producto.Nombre);

      setSugerenciasNombres(sugerencias);
    } else {
      setSugerenciasNombres([]);
    }
  }, [busquedaNombre, todosLosProductos, mostrarSugerencias]);

  const handleAgregarProducto = (productoNuevo) => {
    const cantidadNueva = parseFloat(productoNuevo.cantidad) || 1;
    const libre = esItemLibre(productoNuevo);

    setProductosSeleccionados((prevProductos) => {
      if (!libre) {
        const indexExistente = prevProductos.findIndex(
          (p) => !esItemLibre(p) && p.codigo === productoNuevo.codigo,
        );

        if (indexExistente !== -1) {
          const productosActualizados = [...prevProductos];
          const cantidadExistente =
            parseFloat(productosActualizados[indexExistente].cantidad) || 1;

          productosActualizados[indexExistente] = {
            ...productosActualizados[indexExistente],
            cantidad: redondear2(cantidadExistente + cantidadNueva),
          };

          return productosActualizados;
        }
      }

      const itemNormalizado = {
        ...productoNuevo,
        codigo: libre
          ? `LIBRE-${Date.now()}-${Math.floor(Math.random() * 1000)}`
          : productoNuevo.codigo,
        Nombre: libre ? "-" : productoNuevo.Nombre,
        Precio: redondear2(productoNuevo.Precio),
        cantidad: cantidadNueva,
        esLibre: libre,
      };

      return [itemNormalizado, ...prevProductos];
    });
  };

  const handleFiadoClick = () => {
    setMostrarClientes((prev) => !prev);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      const monto = parseFloat(String(precioIngresado).replace(",", "."));
      if (!Number.isNaN(monto) && monto > 0) {
        handleAgregarProducto({
          codigo: `LIBRE-${Date.now()}`,
          Nombre: "-",
          Precio: redondear2(monto),
          cantidad: 1,
          esLibre: true,
        });
        setPrecioIngresado("");
      }
    }
  };

  const handleChangeCodigo = (e) => {
    setBusquedaCodigo(e.target.value);
  };

  const handleChangeNombre = (e) => {
    setBusquedaNombre(e.target.value);
    setMostrarSugerencias(e.target.value.trim() !== "");
  };

  const handleClickSugerencia = async (nombre) => {
    const productoLocal = todosLosProductos.find((p) => p.Nombre === nombre);
    if (productoLocal) {
      handleAgregarProducto({ ...productoLocal, cantidad: 1, esLibre: false });
      setBusquedaNombre("");
      setSugerenciasNombres([]);
      setMostrarSugerencias(false);
    }
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      setMostrarSugerencias(false);
    }, 120);
  };

  const handleRemoveProducto = (index) => {
    setProductosSeleccionados((prev) => prev.filter((_, i) => i !== index));
  };

  const calcularTotal = () => {
    const total = productosSeleccionados.reduce((acc, producto) => {
      const cantidad = parseFloat(producto.cantidad) || 1;
      return acc + cantidad * (parseFloat(producto.Precio) || 0);
    }, 0);
    return redondear2(total);
  };

  const handleCantidadChange = (e, index) => {
    const valor = e.target.value;
    setProductosSeleccionados((prev) => {
      const copia = [...prev];
      copia[index] = {
        ...copia[index],
        cantidad: valor === "" ? "" : parseFloat(valor),
      };
      return copia;
    });
  };

  const handleClienteSeleccionado = (id) => {
    setClienteSeleccionadoId(id);
  };

  const handlePagoVirtualClick = async () => {
    const totalVenta = calcularTotal();
    if (totalVenta <= 0 || facturandoArca) return;

    const fechaVenta = obtenerFechaActual();

    setMostrarModalArca(false);
    setFacturandoArca(true);
    setEstadoArca(null);

    try {
      const response = await fetch("http://localhost:3000/arca/facturar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          total: totalVenta,
          medioPago: "cuentaDni",
          fecha: fechaVenta,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.ok) {
        await procesarCaja("cuentaDni", totalVenta, obtenerFechaActual);
        setProductosSeleccionados([]);

        setEstadoArca({
          tipo: "ok",
          mensaje: data.modoPrueba
            ? `Pago virtual registrado (modo prueba) - CAE sim: ${data.cae}`
            : `Comprobante ARCA aprobado - CAE: ${data.cae}`,
        });
      } else {
        setEstadoArca({
          tipo: "error",
          mensaje:
            data?.error ||
            "ARCA rechazó o no confirmó el comprobante. No se limpió el carrito para reintentar.",
        });
      }
    } catch (error) {
      console.error("Error en Pago Virtual (ARCA):", error);
      setEstadoArca({
        tipo: "error",
        mensaje:
          "Sin respuesta del servicio ARCA en localhost:3000. Reintentá o cobrá en efectivo.",
      });
    } finally {
      setFacturandoArca(false);
    }
  };

  const handleGuardarClick = async () => {
    if (
      clienteSeleccionadoId === null ||
      productosSeleccionados.length === 0 ||
      guardandoCuenta
    ) {
      return;
    }

    setGuardandoCuenta(true);
    try {
      const fechaHoy = obtenerFechaActual();

      for (const producto of productosSeleccionados) {
        const cantidad = parseFloat(producto.cantidad) || 1;
        const libre = esItemLibre(producto);
        const montoUnitario = redondear2(producto.Precio);

        const body = libre
          ? {
              ClienteID: clienteSeleccionadoId,
              codigo: null,
              fecha: fechaHoy,
              cantidad,
              esLibre: true,
              montoUnitario,
              conceptoLibre: `Importe sin código (${fechaHoy})`,
            }
          : {
              ClienteID: clienteSeleccionadoId,
              codigo: producto.codigo,
              fecha: fechaHoy,
              cantidad,
              esLibre: false,
            };

        const res = await fetch("http://localhost:3000/cliente_mercaderia", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          throw new Error(`Error al guardar ítem en cuenta (${res.status})`);
        }
      }

      await procesarCaja("fiado", calcularTotal(), obtenerFechaActual);

      setProductosSeleccionados([]);
      setMostrarClientes(false);
      setClienteSeleccionadoId(null);
      setBusquedaCliente("");
    } catch (error) {
      console.error("Error al guardar datos:", error.message);
    } finally {
      setGuardandoCuenta(false);
    }
  };

  const totalUnidades = redondear2(
    productosSeleccionados.reduce((total, prod) => {
      const cant = parseFloat(prod.cantidad);
      if (Number.isNaN(cant) || cant <= 0) return total + 1;
      return total + cant;
    }, 0),
  );

  const clientesFiltrados = [...clientes]
    .filter((cliente) =>
      String(cliente.Nombre || "")
        .toLowerCase()
        .includes(busquedaCliente.trim().toLowerCase()),
    )
    .sort((a, b) =>
      String(a.Nombre || "").localeCompare(String(b.Nombre || "")),
    );

  return (
    <div className="ventas-container">
      {mostrarModalArca && (
        <div
          className="modal-arca-backdrop"
          onClick={() => !facturandoArca && setMostrarModalArca(false)}
        >
          <div className="modal-arca-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-arca-top">Confirmar factura en ARCA</div>
            <div className="modal-arca-content">
              <div>¿Está seguro de cobrar y emitir esta factura en ARCA?</div>
              <div className="modal-arca-resumen">
                <span>Total a facturar:</span>
                <strong>$ {calcularTotal()}</strong>
              </div>
              <div className="modal-arca-aviso">
                Esta acción genera un comprobante fiscal real en ARCA
                (Producción - PV 6).
              </div>
            </div>
            <div className="modal-arca-footer">
              <button
                type="button"
                className="btn-modal-cancelar"
                onClick={() => setMostrarModalArca(false)}
                disabled={facturandoArca}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-modal-confirmar-arca"
                onClick={handlePagoVirtualClick}
                disabled={facturandoArca}
              >
                {facturandoArca ? "Procesando..." : "Sí, facturar en ARCA"}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleBackInicio}
        className="volverInicioV"
      >
        ← Volver
      </button>

      <h1>Ventas</h1>

      <div className="buscador-container">
        <div className="buscador-input-group">
          <input
            type="text"
            placeholder="Buscar por código"
            value={busquedaCodigo}
            onChange={handleChangeCodigo}
          />
        </div>

        <div className="buscador-input-group">
          <input
            type="text"
            placeholder="Ingresar precio (Enter)"
            value={precioIngresado}
            onChange={(e) => setPrecioIngresado(e.target.value)}
            onKeyDown={handleKeyPress}
          />
        </div>

        <div className="buscador-input-group">
          <input
            type="text"
            placeholder="Buscar por nombre"
            value={busquedaNombre}
            onChange={handleChangeNombre}
            onFocus={() => setMostrarSugerencias(busquedaNombre.trim() !== "")}
            onBlur={handleInputBlur}
          />

          {sugerenciasNombres.length > 0 && (
            <ul className="sugerencias-nombres">
              {sugerenciasNombres.map((nombre, index) => (
                <li
                  key={`${nombre}-${index}`}
                  onMouseDown={() => handleClickSugerencia(nombre)}
                >
                  {nombre}
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="contador-productos">
          Total de productos: {totalUnidades}
        </p>
      </div>

      <div className="ventas-layout">
        <div className="tabla-ventas-wrapper">
          <table className="tabla-ventas">
            <thead>
              <tr>
                <th style={{ width: "85px" }}>Cant</th>
                <th>Nombre</th>
                <th style={{ width: "110px" }}>Unidad</th>
                <th style={{ width: "110px" }}>Total</th>
                <th style={{ width: "52px" }}></th>
              </tr>
            </thead>
            <tbody>
              {productosSeleccionados.map((producto, index) => {
                const cantidad = parseFloat(producto.cantidad) || 1;
                const total = redondear2(
                  cantidad * (parseFloat(producto.Precio) || 0),
                );

                return (
                  <tr key={producto.codigo || index}>
                    <td>
                      <input
                        type="number"
                        min="0.05"
                        step="0.05"
                        value={producto.cantidad}
                        onChange={(e) => handleCantidadChange(e, index)}
                      />
                    </td>
                    <td>
                      {producto.esLibre
                        ? "Sin código (monto libre)"
                        : producto.Nombre}
                    </td>
                    <td>$ {producto.Precio}</td>
                    <td>$ {total}</td>
                    <td>
                      <button
                        className="sacarProducto"
                        type="button"
                        onClick={() => handleRemoveProducto(index)}
                        title="Quitar producto"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="panel-cobro-columna">
          <div className="parte-dos">
            <p className="total-banner">Total Venta: $ {calcularTotal()}</p>
            <div className="button-container">
              <button
                type="button"
                onClick={async () => {
                  const totalVenta = calcularTotal();
                  await procesarCaja(
                    "efectivo",
                    totalVenta,
                    obtenerFechaActual,
                  );
                  setProductosSeleccionados([]);
                }}
                disabled={
                  calcularTotal() === 0 || facturandoArca || guardandoCuenta
                }
              >
                Efectivo
              </button>
              <button
                type="button"
                onClick={() => setMostrarModalArca(true)}
                disabled={
                  calcularTotal() === 0 || facturandoArca || guardandoCuenta
                }
              >
                {facturandoArca ? "Procesando..." : "Pago Virtual (ARCA)"}
              </button>
              <button
                type="button"
                onClick={handleFiadoClick}
                disabled={
                  calcularTotal() === 0 || facturandoArca || guardandoCuenta
                }
              >
                Cuenta
              </button>
            </div>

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

          {mostrarClientes && (
            <div className="tabla-clientes">
              <h2>Lista de Clientes</h2>

              <input
                type="text"
                className="buscador-cliente-fiado"
                placeholder="Buscar cliente..."
                value={busquedaCliente}
                onChange={(e) => setBusquedaCliente(e.target.value)}
              />

              <button
                type="button"
                className="btn-guardar-fiado"
                onClick={handleGuardarClick}
                disabled={clienteSeleccionadoId === null || guardandoCuenta}
              >
                {guardandoCuenta ? "Guardando..." : "Guardar"}
              </button>

              <div className="lista-clientes-scroll">
                <table>
                  <tbody>
                    {clientesFiltrados.map((cliente) => (
                      <tr key={cliente.ClienteID}>
                        <td>
                          <label>
                            <input
                              type="radio"
                              name="clienteRadio"
                              value={cliente.ClienteID}
                              checked={
                                clienteSeleccionadoId === cliente.ClienteID
                              }
                              onChange={() =>
                                handleClienteSeleccionado(cliente.ClienteID)
                              }
                            />
                            <span>{cliente.Nombre}</span>
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Ventas;
