/* =========================================================
   Manual Anti-Bullying Ilustrado — Interações
   ========================================================= */

(function () {
  // Links de checkout configuráveis (troque pelas suas URLs reais)
  const CHECKOUT_URLS = {
    completo: '#checkout-completo',
    basico: '#checkout-basico'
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
      } else {
        pkgBtn.textContent = 'Quero só o Manual →';
        pkgBtn.dataset.plan = 'basico';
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

  function showCheckoutDemo(plan) {
    const titleEl = document.getElementById('checkout-modal-title');
    const descEl = document.getElementById('checkout-modal-desc');
    const priceEl = document.getElementById('checkout-modal-price');
    if (plan === 'basico') {
      titleEl.textContent = 'Pacote Básico selecionado';
      descEl.textContent = 'Manual Anti-Bullying com 150 situações ilustradas em 6 capítulos. Conecte seu link real de pagamento (Wiapy, Kiwify, Hotmart, etc.) no arquivo main.js.';
      priceEl.textContent = 'R$ 19,90';
    } else {
      titleEl.textContent = 'Pacote Completo selecionado';
      descEl.textContent = 'Manual Anti-Bullying + todos os 7 bônus especiais e modelos editáveis. Conecte seu link real de pagamento (Wiapy, Kiwify, Hotmart, etc.) no arquivo main.js.';
      priceEl.textContent = 'R$ 39,90';
    }
    openModal('modal-checkout-demo');
  }

  if (pkgBtn) {
    pkgBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (selectedPkg === 'basico') {
        openModal('manual-basic-upgrade');
      } else {
        showCheckoutDemo('completo');
      }
    });
  }

  document.querySelectorAll('[data-direct-checkout]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const plan = btn.dataset.directCheckout || 'completo';
      showCheckoutDemo(plan);
    });
  });

  const acceptUpgrade = document.getElementById('btn-accept-upgrade');
  if (acceptUpgrade) {
    acceptUpgrade.addEventListener('click', () => {
      closeModal(document.getElementById('manual-basic-upgrade'));
      selectPackage('completo');
      showCheckoutDemo('completo');
    });
  }

  const keepBasic = document.getElementById('btn-keep-basic');
  if (keepBasic) {
    keepBasic.addEventListener('click', () => {
      closeModal(document.getElementById('manual-basic-upgrade'));
      showCheckoutDemo('basico');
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
