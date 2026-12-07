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

const nameList = document.getElementById('name-list');
const layoutList = document.getElementById('layout-list');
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

function readSelection() {
  const params = new URLSearchParams(location.search);
  return {
    name: names.find(({ id }) => id === params.get('name')) ?? names[0],
    layout: layouts.find(({ id }) => id === params.get('layout')) ?? layouts[0]
  };
}

let { name, layout } = readSelection();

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

function render() {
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
  copyStatus.textContent = '';
}

function updateSelection() {
  history.replaceState(null, '', selectionUrl());
  render();
}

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
  ({ name, layout } = readSelection());
  render();
  revealSelectedName();
});

render();
revealSelectedName();
