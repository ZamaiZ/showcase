import { clamp, liga, seg, todos, um, type Cena } from "./base"

/* Robô: o que a câmera do robô vê */
export const robo: Cena = (el, i18n) => {
  const { T, din, linha } = i18n
  el.className = 'cena rb'
  const val = din(8500)
  const doc = (n: string, l: string) => `<div class="doc"><span>${n}</span><hr><span>${l}</span><hr><strong>${val}</strong></div>`
  let n = 0
  const o = (s: string) => `<span class="ocr" style="--n:${n++}">${s}</span>`
  const etapas = [T('Medições', 'Measurements'), T('Documentos', 'Documents'), T('Inserir nota', 'Insert invoice'), T('Itens', 'Items'), T('Observações', 'Notes'), T('Anexos', 'Attachments'), 'CPAG', T('Parcelas', 'Instalments'), T('Pagamento', 'Payment'), T('Pergunta', 'Prompt'), T('Exportar', 'Export')]
  el.innerHTML = `<div class="monitor">
    <div class="docs apaga">${doc(T('Medição', 'Measurement'), T('Fornecedor A', 'Supplier A'))}${doc(T('Nota fiscal', 'Invoice'), T('Fornecedor A', 'Supplier A'))}${doc(T('Boleto', 'Bank slip'), T('vence 07/01', 'due 07 Jan'))}<p class="veredito ok">${T('Três valores iguais: o item segue para o lançamento.', 'Three equal amounts: the item moves on to entry.')}</p></div>
    <div class="erp apaga"><div class="jan"><header>${T('Representação da tela do ERP', 'Representation of the ERP screen')}</header>
      <div class="grade"><div><label>${o('Fornecedor')}</label><span class="v">${o('FORNECEDOR A LTDA')}</span></div><div><label>${o('Número')}</label><span class="v">${o('1042')}</span></div><div><label>${o('Emissão')}</label><span class="v">${o('28/12/2026')}</span></div><div><label>${o('Valor')}</label><span class="v">${o('8.500,00')}</span></div></div>
      <div class="rod"><span>${o('Confirmar')}</span></div></div></div>
    <div class="leituras apaga">${linha(T('Valor esperado', 'Expected value'), '<code>8.500,00</code>')}${linha(T('OCR do Windows', 'Windows OCR'), `<code>B.5OO,00</code> ${T('não confirma', 'does not confirm')}`, 'no')}${linha('RapidOCR', `<code>8.500,00</code> ${T('confirma', 'confirms')}`, 'ok')}</div>
    <div class="diario apaga">${linha('<code>intencao_exportar</code>', T('registrada antes do clique', 'recorded before the click'), 'de')}${linha(T('Clique que grava', 'Click that writes'), T('uma única vez', 'once only'))}${linha(T('Leitura da resposta', 'Reading the reply'), T('pode ser repetida', 'may be repeated'))}${linha(T('Resposta reconhecida', 'Reply recognised'), '<code>confirmado_exportar</code>', 'ok')}${linha(T('Sem certeza', 'Not certain'), T('incerto: uma pessoa verifica', 'uncertain: a person checks'), 'no')}</div>
  </div>
  <div><div class="etapas">${etapas.map((e, i) => `<i class="${i === 5 || i === 10 ? 'grava' : ''}" title="${e}"></i>`).join('')}</div><p class="legenda mu"></p></div>`
  const [docs, erp, leit, diario] = todos(el, '.monitor > div'), tiras = todos(el, '.etapas i'), leg = um(el, '.legenda')
  let antes = ''
  return (f) => {
    const n = Math.round(f)
    liga(docs, n === 0); liga(erp, n > 0 && n < 4); liga(leit, n === 2); liga(diario, n === 4)
    erp.classList.toggle('lendo', n >= 1); erp.classList.toggle('perto', n === 2)
    const k = f <= 2.3 ? 0 : seg(f, 2.3, 3) * 10
    tiras.forEach((i, j) => i.style.setProperty('--p', String(f > 3.5 ? 1 : clamp(k - j))))
    const txt = n < 3 ? T('Onze etapas; a borda marca as duas que gravam no ERP.', 'Eleven steps; the outline marks the two that write to the ERP.') : n === 3 ? `${T('Etapa', 'Step')} ${Math.min(10, Math.ceil(k)) || 1}: ${etapas[Math.max(0, Math.min(10, Math.ceil(k)) - 1)]}` : `${T('Etapa', 'Step')} 11: ${etapas[10]}`
    if (txt !== antes) leg.textContent = antes = txt
  }
}
