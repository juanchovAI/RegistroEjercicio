import { createClient } from "contentful";

const space = import.meta.env.VITE_CONTENTFUL_SPACE_ID;
const environment = import.meta.env.VITE_CONTENTFUL_ENVIRONMENT || "master";
const accessToken = import.meta.env.VITE_CONTENTFUL_DELIVERY_TOKEN;

if (!space || !accessToken) {
  console.warn("Faltan variables de entorno de Contentful.");
}

export const contentfulClient = createClient({
  space,
  environment,
  accessToken,
});

export const CONTENT_TYPES = {
  participante: "participante",
  registro: "registro",
};

export async function getParticipantes() {
  const res = await contentfulClient.getEntries({
    content_type: CONTENT_TYPES.participante,
    order: "fields.nombre",
    limit: 200,
  });
  return res.items;
}

export async function getRegistros({ participanteId } = {}) {
  const pageSize = 1000;
  let skip = 0;
  let all = [];
  let total = 0;

  do {
    const query = {
      content_type: CONTENT_TYPES.registro,
      order: "-fields.fecha",
      limit: pageSize,
      skip,
    };

    if (participanteId) {
      query["fields.participante.sys.id"] = participanteId;
    }

    const res = await contentfulClient.getEntries(query);

    total = res.total;
    all = all.concat(res.items);
    skip += pageSize;
  } while (all.length < total);

  return all;
}


export function normalizeParticipante(entry) {
  const f = entry.fields || {};
  const foto = f.foto;
  const fileUrl = foto?.fields?.file?.url;
  const fotoUrl = fileUrl
    ? fileUrl.startsWith("//")
      ? `https:${fileUrl}`
      : fileUrl
    : null;

  return {
    id: entry.sys.id,
    nombre: f.nombre ?? "Sin nombre",
    fotoUrl,
    deuda: Number.isFinite(f.deuda) ? f.deuda : Number(f.deuda || 0), // 👈 nuevo
  };
}


export function normalizeRegistro(entry) {
  const f = entry.fields || {};
  const participanteRef = f.participante;

  return {
    id: entry.sys.id,
    fecha: f.fecha, // ISO string
    tiempo: Number(f.tiempo || 0),
    calorias: Number(f.calorias || 0),
    participanteId: participanteRef?.sys?.id,
  };
}

export async function getUltimoAcomulado() {
  const res = await contentfulClient.getEntries({
    content_type: "acomulado",
    limit: 1,
    order: "-sys.createdAt", // 👈 último creado
  });

  return res.items?.[0] ?? null;
}

export function normalizeAcomulado(entry) {
  if (!entry) {
    return {
      acomuladoActual: 0,
      updatedAt: null,
    };
  }

  const f = entry.fields || {};

  return {
    acomuladoActual: Number(f.acomuladoActual || 0),
    updatedAt: entry.sys.updatedAt || entry.sys.createdAt, // 👈 fecha del registro
  };
}

