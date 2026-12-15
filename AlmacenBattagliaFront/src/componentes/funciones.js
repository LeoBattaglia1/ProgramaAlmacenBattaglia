export const obtenerFechaActual = () => {
  const ahora = new Date();
  const year = ahora.getFullYear();
  const month = String(ahora.getMonth() + 1).padStart(2, "0");
  const day = String(ahora.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export async function procesarCaja(tipoPago, monto, obtenerFechaActual) {
  if (monto === 0) return;

  const fecha = obtenerFechaActual();
  const url = `http://localhost:3000/caja/fecha/${fecha}`;

  try {
    const response = await fetch(url);
    const fechaExiste = await response.json();

    if (fechaExiste) {
      await actualizarCaja(tipoPago, monto, fecha);
    } else {
      await crearNuevoRegistro(fecha, tipoPago, monto);
    }
  } catch (error) {
    console.error("Error al procesar la caja:", error);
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
  } catch (error) {
    console.error("❌ Error al actualizar la caja:", error.message);
  }
}

async function crearNuevoRegistro(fecha, tipoPago, monto) {
  const url = "http://localhost:3000/caja";

  let efectivo = 0;
  let cuenta_dni = 0;
  let fiado = 0;

  if (tipoPago === "efectivo") {
    efectivo = monto;
  } else if (tipoPago === "cuentaDni") {
    cuenta_dni = monto;
  } else if (tipoPago === "fiado") {
    fiado = monto;
  }

  const nuevoRegistro = {
    fecha,
    efectivo,
    cuenta_dni,
    fiado,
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
    if (!response.ok)
      throw new Error(data.message || "Error al crear el registro de caja");

    console.log("✅ Nuevo registro creado correctamente:", data);
  } catch (error) {
    console.error("❌ Error al crear el nuevo registro:", error.message);
  }
}

export async function actualizarStockDespuesVenta(_productosVendidos) {
  // La tabla mercaderia solo contiene codigo, Nombre y Precio (sin control de stock).
  return;
}
