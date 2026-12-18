export const obtenerFechaActual = () => {
  const ahora = new Date();
  const year = ahora.getFullYear();
  const month = String(ahora.getMonth() + 1).padStart(2, "0");
  const day = String(ahora.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatearFechaDDMMAAAA = (valor) => {
  if (!valor) return "";
  const str = String(valor).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, anio, mes, dia] = isoMatch;
    return `${dia}/${mes}/${anio}`;
  }
  const latamMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (latamMatch) return str;

  const fecha = new Date(str);
  if (Number.isNaN(fecha.getTime())) return str;
  const dia = String(fecha.getUTCDate()).padStart(2, "0");
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, "0");
  const anio = fecha.getUTCFullYear();
  return `${dia}/${mes}/${anio}`;
};

export const formatearTextoConFechas = (texto) => {
  if (!texto) return "";
  return String(texto).replace(
    /(\d{4})-(\d{2})-(\d{2})/g,
    (_, anio, mes, dia) => `${dia}/${mes}/${anio}`,
  );
};

const redondearMonto = (valor) => Number(Number(valor || 0).toFixed(2));

export async function procesarCaja(
  tipoPago,
  monto,
  obtenerFecha = obtenerFechaActual,
) {
  const montoRedondeado = redondearMonto(monto);
  if (montoRedondeado === 0) return null;

  const fecha = obtenerFecha();
  const url = `http://localhost:3000/caja/fecha/${fecha}`;

  try {
    const response = await fetch(url);
    const fechaExiste = await response.json();

    if (fechaExiste) {
      return await actualizarCaja(tipoPago, montoRedondeado, fecha);
    }
    return await crearNuevoRegistro(fecha, tipoPago, montoRedondeado);
  } catch (error) {
    console.error("Error al procesar la caja:", error);
    return null;
  }
}

async function actualizarCaja(tipoPago, monto, fecha) {
  const url = `http://localhost:3000/caja/actualizar/${tipoPago}/${fecha}`;

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ monto }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Error al actualizar la caja");
    }

    console.log("✅ Caja actualizada correctamente:", data);
    return data;
  } catch (error) {
    console.error("❌ Error al actualizar la caja:", error.message);
    return null;
  }
}

async function crearNuevoRegistro(fecha, tipoPago, monto) {
  const url = "http://localhost:3000/caja";

  const nuevoRegistro = {
    fecha,
    efectivo: tipoPago === "efectivo" ? monto : 0,
    cuenta_dni: tipoPago === "cuentaDni" ? monto : 0,
    fiado: tipoPago === "fiado" ? monto : 0,
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(nuevoRegistro),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Error al crear el registro de caja");
    }

    console.log("✅ Nuevo registro creado correctamente:", data);
    return data;
  } catch (error) {
    console.error("❌ Error al crear el nuevo registro:", error.message);
    return null;
  }
}

export async function actualizarStockDespuesVenta(_productosVendidos) {
  // La tabla mercaderia solo contiene codigo, Nombre y Precio (sin control de stock).
  return;
}
