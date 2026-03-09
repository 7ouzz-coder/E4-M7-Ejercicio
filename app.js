const { pool } = require("./db");

const realizarTransferencia = async (cuentaOrigenId, cuentaDestinoId, monto) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    console.log("Iniciar transaccion");

    // le resto el monto a la cuenta que envia
    const restarSaldo = await client.query({
      text: "UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2",
      values: [monto, cuentaOrigenId],
    });

    // si no encontro la cuenta, lanzo un error para que caiga al catch
    if (restarSaldo.rowCount === 0) {
      throw new Error(`No se encontro la cuenta origen con ID ${cuentaOrigenId}`);
    }

    // ahora le sumo el monto a la cuenta que recibe
    const sumarSaldo = await client.query({
      text: "UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2",
      values: [monto, cuentaDestinoId],
    });

    if (sumarSaldo.rowCount === 0) {
      throw new Error(`No se encontro la cuenta destino con ID ${cuentaDestinoId}`);
    }

    // se confirman los cambios
    await client.query("COMMIT");
    console.log(`Transferencia exitosa: $${monto} de cuenta #${cuentaOrigenId} a cuenta #${cuentaDestinoId}`);

  } catch (error) {
    // si hubo un error, se dehacen los cambios
    await client.query("ROLLBACK");
    console.error(`Transferencia revertida. Error: ${error.message}`);

  } finally {
    client.release();
  }
};

const app = async () => {
  console.log("PRUEBA 1: Transferencia exitosa");
  await realizarTransferencia(1, 2, 100.00);

  console.log("PRUEBA 2: Saldo insuficiente. (ROLLBACK de la transferencia)");
  await realizarTransferencia(2, 1, 600.00);

  await pool.end();
};

app();