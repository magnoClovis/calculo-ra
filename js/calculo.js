const NOTA_APROBADO = 5;

// Representa un decimal como un entero por 10 elevado a un exponente.
function decimalExacto(valor) {
  const [mantisa, exponente = "0"] = String(valor).split("e");
  const [entera, fraccion = ""] = mantisa.split(".");
  return [BigInt(entera + fraccion), Number(exponente) - fraccion.length];
}

function alcanzaAprobado(items) {
  // Compara suma(nota * peso) con 5 * suma(peso), sin dividir ni redondear.
  const terminos = items.filter(it => isFinite(it.w) && it.w > 0).map(it => {
    const [peso, ePeso] = decimalExacto(it.w);
    const nota = isFinite(it.g) && it.g >= 0 && it.g <= 10 ? it.g : 0;
    const [valor, eNota] = decimalExacto(nota);
    const escalaNota = 10n ** BigInt(-eNota);
    return [peso * (valor - BigInt(NOTA_APROBADO) * escalaNota), ePeso + eNota];
  });
  const exponenteComun = Math.min(...terminos.map(([, e]) => e));
  return terminos.reduce((suma, [valor, e]) =>
    suma + valor * 10n ** BigInt(e - exponenteComun), 0n) >= 0n;
}

// items es una lista de { w: peso, g: nota }. Lo que no sea válido llega como NaN
function calcular(items) {
  let totalW = 0;
  items.forEach(function (it) {
    if (isFinite(it.w) && it.w > 0) totalW += it.w;
  });
  if (totalW === 0) return null;

  let evalW = 0;
  let acum = 0;
  let nEval = 0;
  items.forEach(function (it) {
    const pesoOk = isFinite(it.w) && it.w > 0;
    const notaOk = isFinite(it.g) && it.g >= 0 && it.g <= 10;
    if (pesoOk && notaOk) {
      evalW += it.w;
      acum += it.g * it.w / totalW;
      nEval++;
    }
  });

  const resto = (totalW - evalW) / totalW;
  const todo = nEval > 0 && resto < 0.000001;

  return {
    totalW: totalW,
    evalW: evalW,
    acum: acum,
    nEval: nEval,
    todo: todo,
    aprobado: todo && alcanzaAprobado(items),
    media: evalW > 0 ? acum / (evalW / totalW) : NaN,
    necesario: resto > 0.000001 ? (NOTA_APROBADO - acum) / resto : NaN
  };
}
