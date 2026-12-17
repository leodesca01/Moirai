// Registro della mostra: le sale, i loro colori, i tre fili.
// Ogni sala è dipinta con il colorante o il supporto materiale della sua epoca.

export const MOSTRA = {
  titolo: 'Moire',
  sottotitolo: 'Storia del filo della vita: la molecola, il calcolo, la misura',
  descrizione:
    'Una mostra in diciassette sale sulla nascita della biologia molecolare, della bioinformatica e della biostatistica, dal 1865 a oggi.',
  aggiornata: '2026-12-16',
};

// I tre fili. Il glifo accompagna sempre il colore, così il filo si riconosce anche senza.
export const FILI = {
  mol: { nome: 'La molecola', breve: 'molecola', disciplina: 'biologia molecolare', glifo: '●', colore: '#C2274B' },
  calc: { nome: 'Il calcolo', breve: 'calcolo', disciplina: 'bioinformatica', glifo: '■', colore: '#1F55C0' },
  mis: { nome: 'La misura', breve: 'misura', disciplina: 'biostatistica', glifo: '▲', colore: '#B07A00' },
};

// wall: colore della parete; on: testo sulla parete; on2: testo attenuato sulla parete;
// acc: accento leggibile su carta chiara; luce: accento leggibile nelle teche scure; tinta: nome del colorante o del supporto.
export const SALE = [
  { n: 1, slug: 'eredita', titolo: 'Il carattere e il nucleo', breve: 'Eredità', da: 1865, a: 1927, fili: ['mol'],
    tinta: 'carminio', tintaNota: 'Il colorante con cui i citologi dell’Ottocento resero visibili i cromosomi.',
    wall: '#8C1C3E', on: '#FBEFE8', on2: '#EBC3CB', acc: '#A01F45', luce: '#FF7A9C' },
  { n: 2, slug: 'misura', titolo: 'La misura del vivente', breve: 'Misura', da: 1869, a: 1935, fili: ['mis'],
    tinta: 'blu di Prussia', tintaNota: 'L’inchiostro dei registri in cui i biometristi annotavano stature, piselli e raccolti.',
    wall: '#16335B', on: '#F2EFE6', on2: '#B8C7DD', acc: '#1D4A8A', luce: '#86B4FF' },
  { n: 3, slug: 'gene', titolo: 'Di che cosa è fatto un gene', breve: 'Gene', da: 1928, a: 1952, fili: ['mol', 'mis'],
    tinta: 'agar', tintaNota: 'Il terreno ambrato delle piastre su cui crescevano pneumococchi, muffe e batteri infettati dai fagi.',
    wall: '#E6BC6A', on: '#1B160B', on2: '#5A4517', acc: '#8A5A00', luce: '#F3C969' },
  { n: 4, slug: 'doppia-elica', titolo: 'La doppia elica', breve: 'Doppia elica', da: 1951, a: 1958, fili: ['mol', 'calc'],
    tinta: 'pellicola', tintaNota: 'Il nero della lastra fotografica su cui i raggi X disegnarono la forma del DNA.',
    wall: '#0E1012', on: '#E9E6DE', on2: '#A3A7AC', acc: '#3D4C63', luce: '#FFB84D' },
  { n: 5, slug: 'codice', titolo: 'Il codice', breve: 'Codice', da: 1954, a: 1966, fili: ['mol'],
    tinta: 'blu X-gal', tintaNota: 'Il precipitato indaco che segnala quando l’operone del lattosio è acceso.',
    wall: '#145F7A', on: '#F0F6F7', on2: '#B7D8E0', acc: '#0E6A8A', luce: '#52CFEA' },
  { n: 6, slug: 'prova', titolo: 'La prova', breve: 'Prova', da: 1946, a: 1979, fili: ['mis'],
    tinta: 'eosina', tintaNota: 'Il rosa dei vetrini di ogni ospedale: il colore della medicina che impara a contare.',
    wall: '#EE6485', on: '#1C0A10', on2: '#4F0D20', acc: '#B81F4E', luce: '#FF8FA8' },
  { n: 7, slug: 'calcolatore', titolo: 'Il calcolatore in laboratorio', breve: 'Calcolatore', da: 1962, a: 1990, fili: ['calc'],
    tinta: 'modulo continuo', tintaNota: 'La carta a righe verdi dei tabulati su cui uscirono i primi allineamenti.',
    wall: '#D2E8CB', on: '#10240F', on2: '#35592F', acc: '#1B6E33', luce: '#9BE08B' },
  { n: 8, slug: 'tagliare-copiare-leggere', titolo: 'Tagliare, copiare, leggere', breve: 'Tagliare e leggere', da: 1968, a: 1990, fili: ['mol'],
    tinta: 'bromuro di etidio', tintaNota: 'L’arancio delle bande di DNA accese dalla lampada ultravioletta.',
    wall: '#FF6A3A', on: '#1A0C06', on2: '#4E1D0B', acc: '#B2360A', luce: '#FF8A5C' },
  { n: 9, slug: 'genoma', titolo: 'Il genoma umano', breve: 'Genoma', da: 1985, a: 2004, fili: ['mol', 'calc', 'mis'],
    tinta: 'cromatogramma', tintaNota: 'Il bianco dei tracciati a quattro colori usciti dai sequenziatori automatici.',
    wall: '#FFFFFF', on: '#121417', on2: '#5B6068', acc: '#1A63C2', luce: '#6EA8FF' },
  { n: 10, slug: 'omiche', titolo: 'Tutto insieme', breve: 'Omiche', da: 1995, a: 2008, fili: ['mol', 'calc', 'mis'],
    tinta: 'Cy3 e Cy5', tintaNota: 'Il verde e il rosso dei fluorofori sui vetrini dei microarray, su fondo nero.',
    wall: '#0B0D0C', on: '#EDEAE2', on2: '#9EA7A0', acc: '#B3261E', luce: '#57E08A' },
  { n: 11, slug: 'diluvio', titolo: 'Il diluvio', breve: 'Diluvio', da: 2005, a: 2015, fili: ['calc', 'mol'],
    tinta: 'DAPI', tintaNota: 'Il blu della fluorescenza che accende il DNA al microscopio.',
    wall: '#1F3FE0', on: '#F4F5FF', on2: '#C6CEFF', acc: '#1F3FE0', luce: '#8FA2FF' },
  { n: 12, slug: 'popolazioni', titolo: 'Varianti e popolazioni', breve: 'Popolazioni', da: 2002, a: 2026, fili: ['mis', 'calc', 'mol'],
    tinta: 'Giemsa', tintaNota: 'Il lilla delle bande dei cromosomi nei cariotipi.',
    wall: '#E4D3EC', on: '#24123A', on2: '#5B3D7A', acc: '#7A2FA0', luce: '#DDB0F2' },
  { n: 13, slug: 'riscrivere', titolo: 'Riscrivere', breve: 'Riscrivere', da: 1987, a: 2026, fili: ['mol'],
    tinta: 'GFP', tintaNota: 'Il verde della proteina fluorescente che segnala quando una modifica è riuscita.',
    wall: '#1FC277', on: '#06200F', on2: '#07431F', acc: '#0A6E3D', luce: '#3DE08F' },
  { n: 14, slug: 'cellula', titolo: 'Una cellula alla volta', breve: 'Cellula', da: 2009, a: 2026, fili: ['mol', 'calc', 'mis'],
    tinta: 'viridis', tintaNota: 'La scala di colori dal viola al giallo dei grafici a singola cellula.',
    wall: '#3B0F55', on: '#F6F1FA', on2: '#CDBADD', acc: '#5B2A86', luce: '#FDE725' },
  { n: 15, slug: 'forma', titolo: 'La forma e la macchina', breve: 'Forma', da: 1958, a: 2026, fili: ['calc', 'mol'],
    tinta: 'pLDDT', tintaNota: 'L’azzurro con cui AlphaFold colora le regioni di cui è più sicuro.',
    wall: '#65CBF3', on: '#06202E', on2: '#0E4A66', acc: '#0053D6', luce: '#65CBF3' },
  { n: 16, slug: 'prova-oggi', titolo: 'La prova, oggi', breve: 'Prova, oggi', da: 1983, a: 2026, fili: ['mis'],
    tinta: 'grigio ggplot', tintaNota: 'Il fondo grigio con la griglia bianca dei grafici statistici di oggi.',
    wall: '#EBEBEB', on: '#1A1A1A', on2: '#555555', acc: '#B4372D', luce: '#F8766D' },
  { n: 17, slug: 'adesso', titolo: 'Adesso', breve: 'Adesso', da: 2022, a: 2026, fili: ['mol', 'calc', 'mis'],
    tinta: 'quaderno', tintaNota: 'La pagina quadrettata di un quaderno di laboratorio ancora da riempire.',
    wall: '#FBFAF5', on: '#15171C', on2: '#5A5F6B', acc: '#2B4EC9', luce: '#93A8FF' },
];

const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'];
export const romano = (n) => R[n];
export const due = (n) => String(n).padStart(2, '0');
export const fileSala = (s) => `sale/${due(s.n)}-${s.slug}.html`;
