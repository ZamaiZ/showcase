import { liga, todos, um, type Cena } from "./base"

/* Wishlist: a página da loja é lida linha a linha */
export const wishlist: Cena = (el, i18n) => {
  const { T, din, linha } = i18n
  el.className = 'cena wl'
  const no = T('recusado', 'refused'), sim = T('aceito', 'accepted')
  const cod = (v: string) => `<code>${v}</code>`
  el.innerHTML = `<div class="pain barra">https://loja.exemplo/cafeteira-italiana</div>
  <div class="pain meio">
    <div class="apaga">${linha(cod('http://localhost/admin'), no, 'no')}${linha(cod('http://192.168.0.10/'), no, 'no')}${linha(cod('ftp://loja.exemplo/'), no, 'no')}${linha(cod('https://loja.exemplo:8080/'), no, 'no')}${linha(cod('https://loja.exemplo/cafeteira-italiana'), sim, 'ok')}</div>
    <div class="apaga">${linha(T('1. Nome vira IP', '1. Name becomes IP'), 'loja.exemplo')}${linha(T('2. IP é público', '2. IP is public'), T('confirmado', 'confirmed'), 'ok')}${linha(T('3. Conexão', '3. Connection'), T('nesse mesmo IP', 'to that same IP'), 'ok')}${linha(T('Redirecionamentos', 'Redirects'), T('até 3, todos verificados', 'up to 3, all checked'))}${linha(T('Tempo e tamanho', 'Time and size'), T('8 s e 4 MB', '8 s and 4 MB'))}</div>
    <div class="apaga fonte"><pre>&lt;script type="application/ld+json"&gt;
{ "@type": "<mark>Product</mark>",
  "name": "<mark>Cafeteira italiana</mark>",
  "offers": { "price": "<mark>129.90</mark>",
    "priceCurrency": "BRL" } }
&lt;/script&gt;
&lt;meta property="og:image"
  content="<mark>/fotos/cafeteira.jpg</mark>"&gt;</pre></div>
    <div class="apaga">${linha(T('Texto da loja', 'Shop text'), T('Centavos guardados', 'Stored cents'), 'mu')}${linha(cod('129.90'), cod('12990'), 'de')}${linha(cod('R$ 1.299,90'), cod('129990'), 'de')}${linha(cod('1.299'), cod('129900'), 'de')}${linha(cod('USD 25.00'), T('descartado', 'discarded'), 'no')}</div>
    <div class="apaga">${linha(T('Nome vazio', 'Name empty'), T('preenchido', 'filled in'), 'ok')}${linha(T('Preço vazio', 'Price empty'), T('preenchido', 'filled in'), 'ok')}${linha(T('Foto vazia', 'Photo empty'), T('convertida para WebP', 'converted to WebP'), 'ok')}${linha(T('Campo já escrito', 'Field already typed'), T('mantido', 'kept'))}</div>
  </div>
  <div class="pain ficha"><div class="foto"><svg class="apaga" viewBox="0 0 60 60" fill="none" stroke="var(--ac)" stroke-width="2.2" stroke-linejoin="round"><path d="M20 28h20l4 22H16zM18 28l4-14h16l4 14M25 14l2-5h6l2 5M42 18h8v16"/></svg></div>
    <div><div class="campo"><span class="mu">${T('Nome', 'Name')}</span><span class="apaga">Cafeteira italiana</span></div><div class="campo"><span class="mu">${T('Preço', 'Price')}</span><span class="apaga">${din(129.9)}</span></div><div class="campo" style="border:0"><span class="mu">${T('Prioridade', 'Priority')}</span><span class="mu">${T('a pessoa escolhe', 'chosen by the person')}</span></div></div></div>`
  const meio = todos(el, '.meio > div'), fonte = um(el, '.fonte'), campos = todos(el, '.ficha .apaga')
  return (f) => {
    const n = Math.round(f)
    meio.forEach((m, i) => { liga(m, i === n); m.style.transform = `translateX(${(i - f) * 26}px)` })
    fonte.classList.toggle('lido', n >= 2)
    campos.forEach((c) => liga(c, n === 4))
  }
}
