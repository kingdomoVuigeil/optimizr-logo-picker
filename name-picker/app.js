const names = [
  { id: 'automation', addition: 'Automation' },
  { id: 'intralogistik', addition: 'Intralogistik' },
  { id: 'lageroptimierung', addition: 'Lageroptimierung' },
  { id: 'materialfluss', addition: 'Materialfluss' },
  { id: 'intralogistik-retrofit', addition: 'Intralogistik & Retrofit' },
  { id: 'warehouse-automation', addition: 'Warehouse Automation' },
  { id: 'automation-systems', addition: 'Automation Systems' },
  { id: 'intralogistik-software', addition: 'Intralogistik-Software' },
  { id: 'warehouse-systems', addition: 'Warehouse Systems' },
  { id: 'retrofit-systems', addition: 'Retrofit Systems' },
  { id: 'material-flow-systems', addition: 'Material Flow Systems' },
  { id: 'lagersteuerung', addition: 'Lagersteuerung' },
  { id: 'systemintegration', addition: 'Systemintegration' },
  { id: 'industrial-automation', addition: 'Industrial Automation' }
];

const layouts = [
  { id: 'stacked', label: 'Below, left aligned' },
  { id: 'inline', label: 'To the right' },
  { id: 'centered', label: 'Below, centered' },
  { id: 'separate', label: 'Separate legal line' }
];

const customColor = { id: 'custom', label: 'Custom' };
const colors = [
  { id: 'ultramarine', label: 'Ultramarine', hex: '#28369E' },
  { id: 'coral', label: 'Coral', hex: '#BE463D' },
  { id: 'orange', label: 'Orange', hex: '#FF2900' },
  { id: 'grey', label: 'Grey', hex: '#666666' },
  customColor
];

const picker = document.getElementById('picker');
const nameList = document.getElementById('name-list');
const layoutList = document.getElementById('layout-list');
const colorList = document.getElementById('color-list');
const customControls = document.getElementById('custom-color-controls');
const customPicker = document.getElementById('custom-color-picker');
const customHexInput = document.getElementById('custom-color-hex');
const customError = document.getElementById('custom-color-error');
const preview = document.getElementById('preview');
const previewSuffix = preview.querySelector('.lockup-suffix');
const chosenName = document.getElementById('chosen-name');
const copyButton = document.getElementById('copy-link');
const copyStatus = document.getElementById('copy-status');
const mark = preview.querySelector('.mark-wrap');

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function normalizeHex(value) {
  const match = /^#?([0-9a-f]{6})$/i.exec(value?.trim() ?? '');
  return match ? '#' + match[1].toUpperCase() : null;
}

function readSelection() {
  const params = new URLSearchParams(location.search);
  return {
    name: names.find(({ id }) => id === params.get('name')) ?? names[0],
    layout: layouts.find(({ id }) => id === params.get('layout')) ?? layouts[0],
    color: colors.find(({ id }) => id === params.get('color')) ?? colors[0],
    customHex: normalizeHex(params.get('hex')) ?? colors[0].hex
  };
}

let { name, layout, color, customHex } = readSelection();

function legalName(option) {
  return `OptimizR ${option.addition} GmbH`;
}

function suffixText(option, placement) {
  return placement.id === 'separate' ? legalName(option) : `${option.addition} GmbH`;
}

function selectionUrl() {
  const url = new URL(location.href);
  url.searchParams.set('name', name.id);
  url.searchParams.set('layout', layout.id);
  url.searchParams.set('color', color.id);
  if (color === customColor) {
    url.searchParams.set('hex', customHex.slice(1));
  } else {
    url.searchParams.delete('hex');
  }
  return url;
}

const nameItems = names.map(option => {
  const label = element('label', 'name-option');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'company-name';
  radio.value = option.id;
  radio.checked = option === name;
  radio.addEventListener('change', () => {
    name = option;
    updateSelection();
  });
  label.append(radio, element('span', 'name-option-text', legalName(option)));
  nameList.append(label);
  return { option, radio };
});

const layoutItems = layouts.map(placement => {
  const button = element('button', 'layout-card');
  button.type = 'button';
  const previewArt = element('span', 'lockup');
  previewArt.dataset.layout = placement.id;
  previewArt.setAttribute('aria-hidden', 'true');
  const suffix = element('span', 'lockup-suffix');
  previewArt.append(mark.cloneNode(true), suffix);
  button.append(previewArt, element('span', 'layout-card-label', placement.label));
  button.addEventListener('click', () => {
    layout = placement;
    updateSelection();
  });
  layoutList.append(button);
  return { placement, button, suffix };
});

const colorItems = colors.map(option => {
  const label = element('label', 'color-option');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'name-color';
  radio.value = option.id;
  radio.addEventListener('change', () => {
    color = option;
    updateSelection();
  });
  const swatch = element('span', 'color-swatch');
  swatch.style.backgroundColor = option.hex ?? 'var(--custom-swatch)';
  swatch.setAttribute('aria-hidden', 'true');
  label.append(radio, swatch, element('span', 'color-label', option.label));
  colorList.append(label);
  return { option, radio };
});

function renderColorPreview() {
  picker.style.setProperty('--name-color', color.hex ?? customHex);
  picker.style.setProperty('--custom-swatch', customHex);
}

function setHexError(message) {
  customError.textContent = message;
  if (message) {
    customHexInput.setAttribute('aria-invalid', 'true');
  } else {
    customHexInput.removeAttribute('aria-invalid');
  }
}

function render() {
  renderColorPreview();
  customControls.hidden = color !== customColor;
  customPicker.value = customHex.toLowerCase();
  customHexInput.value = customHex;
  setHexError('');
  preview.dataset.layout = layout.id;
  previewSuffix.textContent = suffixText(name, layout);
  chosenName.textContent = legalName(name);
  nameItems.forEach(({ option, radio }) => {
    radio.checked = option === name;
  });
  layoutItems.forEach(({ placement, button, suffix }) => {
    button.setAttribute('aria-pressed', String(placement === layout));
    suffix.textContent = suffixText(name, placement);
  });
  colorItems.forEach(({ option, radio }) => {
    radio.checked = option === color;
  });
  copyStatus.textContent = '';
}

function updateSelection() {
  history.replaceState(null, '', selectionUrl());
  render();
}

function previewCustomColor(hex) {
  customHex = hex;
  renderColorPreview();
  setHexError('');
  copyStatus.textContent = '';
}

customPicker.addEventListener('input', () => {
  previewCustomColor(customPicker.value.toUpperCase());
  customHexInput.value = customHex;
});

customPicker.addEventListener('change', () => {
  customHex = customPicker.value.toUpperCase();
  updateSelection();
});

customHexInput.addEventListener('input', () => {
  const hex = normalizeHex(customHexInput.value);
  if (hex) {
    previewCustomColor(hex);
    customPicker.value = hex.toLowerCase();
  }
});

function commitCustomHex() {
  const hex = normalizeHex(customHexInput.value);
  if (!hex) {
    setHexError('Enter a six-digit hex color, such as #28369E.');
    return;
  }
  customHex = hex;
  updateSelection();
}

customHexInput.addEventListener('change', commitCustomHex);
customHexInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    commitCustomHex();
  }
});

function revealSelectedName() {
  const selected = nameList.querySelector(':checked').closest('label');
  const listBounds = nameList.getBoundingClientRect();
  const optionBounds = selected.getBoundingClientRect();
  if (optionBounds.bottom > listBounds.bottom) {
    nameList.scrollTop += optionBounds.bottom - listBounds.bottom + 5;
  } else if (optionBounds.top < listBounds.top) {
    nameList.scrollTop += optionBounds.top - listBounds.top - 5;
  }
}

copyButton.addEventListener('click', async () => {
  const link = selectionUrl();
  history.replaceState(null, '', link);
  link.hash = '';
  try {
    await navigator.clipboard.writeText(link.href);
    copyStatus.textContent = 'Selection link copied.';
  } catch {
    copyStatus.textContent = 'Your selection is in the address bar. Copy the address to share it.';
  }
});

window.addEventListener('popstate', () => {
  ({ name, layout, color, customHex } = readSelection());
  render();
  revealSelectedName();
});

render();
revealSelectedName();
