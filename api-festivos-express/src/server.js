const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.set('json spaces', 2);
const port = process.env.PORT || 8080;
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/festivos';

const FestivoSchema = new mongoose.Schema({
  dia: Number,
  mes: Number,
  nombre: String,
  diasPascua: Number
}, { _id: false });

const TipoSchema = new mongoose.Schema({
  id: Number,
  tipo: String,
  modoCalculo: String,
  festivos: [FestivoSchema]
}, { collection: 'tipos' });

const Tipo = mongoose.model('Tipo', TipoSchema);

// Algorithm as per rubric: dias = d + (2b + 4c + 6d + 5) MOD 7
function easterSunday(year) {
  const a = year % 19;
  const b = year % 4;
  const c = year % 7;
  const d = (19 * a + 24) % 30;
  const dias = d + (2 * b + 4 * c + 6 * d + 5) % 7;
  
  // Domingo de Ramos: March 15 + dias
  const palmSunday = new Date(Date.UTC(year, 2, 15 + dias));
  const easter = new Date(palmSunday);
  easter.setUTCDate(palmSunday.getUTCDate() + 7);
  return easter;
}

function nextMonday(date) {
  const result = new Date(date);
  const day = result.getUTCDay(); // 0: Sun, 1: Mon
  const diff = day === 1 ? 0 : (8 - day) % 7;
  result.setUTCDate(result.getUTCDate() + diff);
  return result;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function validDateParts(year, month, day) {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

async function calculateHolidays(year) {
  const tipos = await Tipo.find({}).lean();
  const easter = easterSunday(year);
  const holidays = [];

  for (const tipo of tipos) {
    for (const f of tipo.festivos) {
      let date;
      if (tipo.id === 1) {
        date = new Date(Date.UTC(year, f.mes - 1, f.dia));
      } else if (tipo.id === 2) {
        date = nextMonday(new Date(Date.UTC(year, f.mes - 1, f.dia)));
      } else if (tipo.id === 3) {
        date = new Date(easter);
        date.setUTCDate(date.getUTCDate() + (f.diasPascua || 0));
      } else {
        date = new Date(easter);
        date.setUTCDate(date.getUTCDate() + (f.diasPascua || 0));
        date = nextMonday(date);
      }

      holidays.push({
        nombre: f.nombre,
        fecha: isoDate(date)
      });
    }
  }

  return holidays.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

app.get('/api/festivos/verificar/:anio/:mes/:dia', async (req, res) => {
  const year = parseInt(req.params.anio);
  const month = parseInt(req.params.mes);
  const day = parseInt(req.params.dia);

  if (isNaN(year) || isNaN(month) || isNaN(day) || !validDateParts(year, month, day)) {
    return res.send('Fecha No valida');
  }

  const dateStr = `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  const holidays = await calculateHolidays(year);
  const holiday = holidays.find(h => h.fecha === dateStr);

  if (holiday) {
    return res.send('Es Festivo');
  } else {
    return res.send('No es festivo');
  }
});

app.get('/api/festivos/obtener/:anio', async (req, res) => {
  const year = parseInt(req.params.anio);
  if (isNaN(year)) return res.status(400).send('Año inválido');
  const holidays = await calculateHolidays(year);
  return res.json(holidays);
});

app.get('/health', (_req, res) => res.json({ ok: true, service: 'api-festivos-express' }));

async function seedData() {
  const count = await Tipo.countDocuments();
  if (count === 0) {
    await Tipo.insertMany([
      { id: 1, tipo: 'Fijo', modoCalculo: 'No se puede variar', festivos: [
        { dia: 1, mes: 1, nombre: 'Año nuevo' },
        { dia: 1, mes: 5, nombre: 'Día del Trabajo' },
        { dia: 20, mes: 7, nombre: 'Independencia Colombia' },
        { dia: 7, mes: 8, nombre: 'Batalla de Boyacá' },
        { dia: 8, mes: 12, nombre: 'Inmaculada Concepción' },
        { dia: 25, mes: 12, nombre: 'Navidad' }
      ]},
      { id: 2, tipo: 'Ley de Puente festivo', modoCalculo: 'Se traslada la fecha al siguiente lunes', festivos: [
        { dia: 6, mes: 1, nombre: 'Santos Reyes' },
        { dia: 19, mes: 3, nombre: 'San José' },
        { dia: 29, mes: 6, nombre: 'San Pedro y San Pablo' },
        { dia: 15, mes: 8, nombre: 'Asunción de la Virgen' },
        { dia: 12, mes: 10, nombre: 'Día de la Raza' },
        { dia: 1, mes: 11, nombre: 'Todos los santos' },
        { dia: 11, mes: 11, nombre: 'Independencia de Cartagena' }
      ]},
      { id: 3, tipo: '', modoCalculo: '', festivos: [
        { dia: 0, mes: 0, nombre: 'Jueves Santo', diasPascua: -3 },
        { dia: 0, mes: 0, nombre: 'Viernes Santo', diasPascua: -2 },
        { dia: 0, mes: 0, nombre: 'Domingo de Pascua', diasPascua: 0 }
      ]},
      { id: 4, tipo: '', modoCalculo: '', festivos: [
        { dia: 0, mes: 0, nombre: 'Ascensión del Señor', diasPascua: 40 },
        { dia: 0, mes: 0, nombre: 'Corpus Christi', diasPascua: 61 },
        { dia: 0, mes: 0, nombre: 'Sagrado Corazón de Jesús', diasPascua: 68 }
      ]}
    ]);
    console.log('MongoDB Seeded with Rubric Data');
  }
}

mongoose.connect(mongoUri).then(() => {
  seedData();
  app.listen(port, () => console.log(`API Festivos corriendo en puerto ${port}`));
}).catch(err => {
  console.error('Error conectando a MongoDB', err);
  process.exit(1);
});
