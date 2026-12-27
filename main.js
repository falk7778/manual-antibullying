/* =========================================================
   Manual Anti-Bullying Ilustrado — Interações
   ========================================================= */

(function () {
  // Links reais de checkout Cakto
  const CHECKOUT_URLS = {
    completo: 'https://pay.cakto.com.br/g3s45hg_1557048',
    basico: 'https://pay.cakto.com.br/38haoxq_1557146'
  };

  // ---------- FAQ Accordion exclusivo ----------
  const faqItems = document.querySelectorAll('.lp-faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.lp-faq-q');
    const answer = item.querySelector('.lp-faq-a');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.lp-faq-q');
        const otherAns = other.querySelector('.lp-faq-a');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ---------- Seletor de Pacotes ----------
  const pkgCards = document.querySelectorAll('.pk-c');
  const pkgBtn = document.getElementById('pk-go');
  let selectedPkg = 'completo';

  function mergeQueryParams(baseUrl, sourceSearch) {
    if (!sourceSearch) return baseUrl;
    try {
      const target = new URL(baseUrl);
      const source = new URLSearchParams(sourceSearch);
      source.forEach((value, key) => {
        if (!target.searchParams.has(key)) {
          target.searchParams.set(key, value);
        }
      });
      return target.toString();
    } catch (_) {
      return baseUrl;
    }
  }

  function buildCheckoutUrl(plan, linkEl) {
    const baseUrl = CHECKOUT_URLS[plan] || CHECKOUT_URLS.completo;
    const rawHref = linkEl && linkEl.getAttribute ? linkEl.getAttribute('href') : '';
    const hrefToUse = rawHref && rawHref.startsWith(baseUrl) ? rawHref : baseUrl;

    // Prioriza as UTMs já decoradas pelo script da UTMify no href do link
    // e complementa com window.location.search caso algum parâmetro falte.
    let finalUrl = mergeQueryParams(hrefToUse, window.location.search);

    // Se for um <button> (ex.: modal de upgrade), reaproveita a query string
    // decorada pela UTMify em qualquer link <a> de checkout já presente na página.
    if (finalUrl === baseUrl || !finalUrl.includes('?')) {
      const decoratedLink = document.querySelector(`a[href^="${baseUrl}?"]`);
      if (decoratedLink) {
        const decoratedHref = decoratedLink.getAttribute('href');
        if (decoratedHref) finalUrl = decoratedHref;
      }
    }

    return finalUrl;
  }

  function setLinkHrefPreservingParams(el, plan) {
    if (!el) return;
    const baseUrl = CHECKOUT_URLS[plan] || CHECKOUT_URLS.completo;
    const currentHref = el.getAttribute('href') || '';
    const qIdx = currentHref.indexOf('?');
    const existingSearch = qIdx !== -1 ? currentHref.slice(qIdx) : '';
    const nextUrl = mergeQueryParams(
      mergeQueryParams(baseUrl, existingSearch),
      window.location.search
    );
    el.setAttribute('href', nextUrl);
  }

  function selectPackage(pkg) {
    selectedPkg = pkg;
    pkgCards.forEach((card) => {
      const isTarget = card.dataset.pkOpt === pkg;
      card.classList.toggle('is-sel', isTarget);
      card.setAttribute('aria-checked', String(isTarget));
    });

    if (pkgBtn) {
      if (pkg === 'completo') {
        pkgBtn.textContent = 'Quero o Pacote Completo →';
        pkgBtn.dataset.plan = 'completo';
        setLinkHrefPreservingParams(pkgBtn, 'completo');
      } else {
        pkgBtn.textContent = 'Quero só o Manual →';
        pkgBtn.dataset.plan = 'basico';
        setLinkHrefPreservingParams(pkgBtn, 'basico');
      }
    }
  }

  pkgCards.forEach((card) => {
    card.addEventListener('click', () => selectPackage(card.dataset.pkOpt));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPackage(card.dataset.pkOpt);
      }
    });
  });

  // ---------- Modais (Upgrade, Checkout Preview, Legal) ----------
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('is-open');
  }

  function closeModal(el) {
    if (el) el.classList.remove('is-open');
  }

  document.querySelectorAll('.lp-modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
    backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(backdrop));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.lp-modal-backdrop.is-open').forEach(closeModal);
    }
  });

  let isNavigatingToCheckout = false;
  function goToCheckout(plan, linkEl) {
    if (isNavigatingToCheckout) return;
    isNavigatingToCheckout = true;
    const url = buildCheckoutUrl(plan, linkEl);
    // Pequeno intervalo para o pixel da UTMify e o Meta Pixel concluírem o InitiateCheckout
    setTimeout(() => {
      window.location.href = url;
    }, 350);
  }

  if (pkgBtn) {
    setLinkHrefPreservingParams(pkgBtn, 'completo');
    pkgBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (selectedPkg === 'basico') {
        openModal('manual-basic-upgrade');
      } else {
        goToCheckout('completo', pkgBtn);
      }
    });
  }

  document.querySelectorAll('[data-direct-checkout]').forEach((btn) => {
    const plan = btn.dataset.directCheckout || 'completo';
    setLinkHrefPreservingParams(btn, plan);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      goToCheckout(plan, btn);
    });
  });

  const acceptUpgrade = document.getElementById('btn-accept-upgrade');
  if (acceptUpgrade) {
    acceptUpgrade.addEventListener('click', () => {
      closeModal(document.getElementById('manual-basic-upgrade'));
      selectPackage('completo');
      goToCheckout('completo', pkgBtn);
    });
  }

  const keepBasic = document.getElementById('btn-keep-basic');
  if (keepBasic) {
    keepBasic.addEventListener('click', () => {
      closeModal(document.getElementById('manual-basic-upgrade'));
      goToCheckout('basico', null);
    });
  }

  // Links legais do rodapé
  document.querySelectorAll('[data-legal-modal]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const type = link.dataset.legalModal;
      const t = document.getElementById('legal-modal-title');
      const d = document.getElementById('legal-modal-desc');
      if (type === 'termos') {
        t.textContent = 'Termos de Uso';
        d.textContent = 'Este material tem caráter exclusivamente educativo e de apoio à conversa em família. O uso é pessoal e familiar, sendo vedada a revenda ou redistribuição comercial. Substitua este texto pelos seus termos oficiais antes de publicar.';
      } else {
        t.textContent = 'Política de Privacidade';
        d.textContent = 'Os dados informados no momento da compra são usados exclusivamente para entrega do material digital e suporte ao comprador, em conformidade com a LGPD. Substitua este texto pela sua política oficial antes de publicar.';
      }
      openModal('modal-legal');
    });
  });
  // ---------- Notificações de Compra (de 30 em 30 segundos) ----------
  const salePopup = document.getElementById('lp-sale-popup');
  const saleClose = document.getElementById('lp-sale-close');
  if (salePopup) {
    // Substitua esta lista por dados reais de pedidos/webhook antes de publicar
    const SALES = [
      { name: 'Camila R.', city: 'São Paulo, SP', product: 'Pacote Completo (R$ 39,90)', time: 'há 1 minuto', color: '#6d28d9' },
      { name: 'Rafael M.', city: 'Belo Horizonte, MG', product: 'Pacote Completo (R$ 39,90)', time: 'há 3 minutos', color: '#0d9488' },
      { name: 'Juliana A.', city: 'Curitiba, PR', product: 'Manual Básico (R$ 19,90)', time: 'há 4 minutos', color: '#ff6b35' },
      { name: 'Fernanda L.', city: 'Campinas, SP', product: 'Pacote Completo (R$ 39,90)', time: 'há 6 minutos', color: '#ec4899' },
      { name: 'Diego S.', city: 'Porto Alegre, RS', product: 'Pacote Completo (R$ 39,90)', time: 'há 8 minutos', color: '#0284c7' },
      { name: 'Patrícia C.', city: 'Recife, PE', product: 'Pacote Completo (R$ 39,90)', time: 'há 11 minutos', color: '#7c3aed' },
      { name: 'Lucas T.', city: 'Goiânia, GO', product: 'Manual Básico (R$ 19,90)', time: 'há 13 minutos', color: '#f59e0b' },
      { name: 'Aline F.', city: 'Florianópolis, SC', product: 'Pacote Completo (R$ 39,90)', time: 'há 15 minutos', color: '#0f766e' }
    ];

    const nameEl = document.getElementById('lp-sale-name');
    const cityEl = document.getElementById('lp-sale-city');
    const prodEl = document.getElementById('lp-sale-prod');
    const timeEl = document.getElementById('lp-sale-time');
    const avatarEl = document.getElementById('lp-sale-avatar');

    let saleIdx = 0;
    let dismissedByUser = false;
    let hideTimer = null;

    function showSaleNotification() {
      if (dismissedByUser) return;
      const sale = SALES[saleIdx % SALES.length];
      saleIdx += 1;

      nameEl.textContent = sale.name;
      cityEl.textContent = sale.city;
      prodEl.innerHTML = 'acabou de garantir o <b>' + sale.product + '</b>';
      timeEl.textContent = sale.time;
      avatarEl.textContent = sale.name.charAt(0).toUpperCase();
      avatarEl.style.background = sale.color;

      salePopup.classList.add('is-visible');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        salePopup.classList.remove('is-visible');
      }, 6500);
    }

    if (saleClose) {
      saleClose.addEventListener('click', () => {
        salePopup.classList.remove('is-visible');
        dismissedByUser = true;
      });
    }

    // Exibe a primeira após 3s e repete a cada 30 segundos
    setTimeout(showSaleNotification, 3000);
    setInterval(showSaleNotification, 30000);
  }
})();
