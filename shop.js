(() => {
  const cart = new Map();
  const lines = document.querySelector('#tee-lines');
  const status = document.querySelector('#tee-status');
  const count = document.querySelector('#tee-count');
  const order = document.querySelector('#tee-order');
  const heading = document.querySelector('#tee-cart-heading');
  const subtotal = document.querySelector('#tee-subtotal');
  const subtotalValue = document.querySelector('#tee-subtotal-value');
  const teePrice = 4500;
  const formatPrice = new Intl.NumberFormat('en-LK');
  const sizes = new Set(['S', 'M', 'L', 'XL', '2XL']);
  const orderUrl = 'https://wa.me/94742651023';

  function render(message) {
    lines.replaceChildren();
    let total = 0;
    const orderLines = [];
    for (const [key, item] of cart) {
      total += item.quantity;
      const description = item.product + ' · ' + item.size + ' × ' + item.quantity;
      orderLines.push(description);
      const row = document.createElement('li');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button outline';
      remove.textContent = 'Remove one';
      remove.setAttribute('aria-label', 'Remove one ' + item.product + ', size ' + item.size);
      remove.addEventListener('click', () => {
        if (--item.quantity === 0) cart.delete(key);
        render('Removed one ' + item.product + ', size ' + item.size + '.');
        heading.focus();
      });
      row.append(description, remove);
      lines.append(row);
    }
    count.textContent = '(' + total + ')';
    status.textContent = [message, total ? total + (total === 1 ? ' tee in your cart.' : ' tees in your cart.') : 'Your cart is empty.'].filter(Boolean).join(' ');
    subtotal.hidden = total === 0;
    subtotalValue.textContent = 'Rs. ' + formatPrice.format(teePrice * total);
    order.hidden = total === 0;
    if (!total) {
      order.removeAttribute('href');
      return;
    }
    const text = ['Hi CODEBREAK, I’d like to order:', '', ...orderLines, '', 'Total tees: ' + total, 'Please confirm availability and the total price.'].join('\n');
    order.href = orderUrl + '?text=' + encodeURIComponent(text);
  }

  document.querySelectorAll('.tee-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const size = new FormData(form).get('size');
      if (!sizes.has(size)) return;
      const product = form.dataset.product;
      const key = product + '/' + size;
      const item = cart.get(key) || { product, size, quantity: 0 };
      item.quantity++;
      cart.set(key, item);
      render('Added ' + product + ', size ' + size + '.');
    });
  });
})();
