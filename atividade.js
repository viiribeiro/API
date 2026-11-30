// API usada: The Rick and Morty API (https://rickandmortyapi.com)
const URL_API = "https://rickandmortyapi.com/api/character";

let paginaAtual = 1;
let totalPaginas = 1;
let temporizador = null;

const $ = (id) => document.getElementById(id);

// ---------- CHAMADA DA API ----------
// Busca uma página de personagens (20 por vez), com filtros opcionais
async function buscarPersonagens(pagina, nome, status) {
  const parametros = new URLSearchParams({ page: pagina });
  if (nome) parametros.set("name", nome);
  if (status) parametros.set("status", status);

  const resposta = await fetch(`${URL_API}?${parametros}`);

  // a API responde 404 quando nenhum personagem combina com a busca
  if (resposta.status === 404) {
    return { info: { pages: 0 }, results: [] };
  }
  if (!resposta.ok) {
    throw new Error("Erro ao buscar na API");
  }
  return resposta.json();
}

// ---------- TELA ----------
function traduzirStatus(status) {
  return { Alive: "Vivo", Dead: "Morto", unknown: "Desconhecido" }[status] || status;
}

function criarCard(personagem) {
  const card = document.createElement("article");
  card.className = "card";

  const imagem = document.createElement("img");
  imagem.src = personagem.image;
  imagem.alt = personagem.name;
  imagem.loading = "lazy";

  const info = document.createElement("div");
  const nome = document.createElement("h2");
  nome.textContent = personagem.name;

  const detalhes = document.createElement("p");
  const ponto = document.createElement("span");
  ponto.className = "ponto " + (personagem.status === "Alive" ? "vivo" : personagem.status === "Dead" ? "morto" : "");
  detalhes.append(ponto, `${traduzirStatus(personagem.status)} · ${personagem.species}`);

  info.append(nome, detalhes);
  card.append(imagem, info);
  return card;
}

function mostrarMensagem(texto, ehErro = false) {
  $("mensagem").textContent = texto;
  $("mensagem").className = ehErro ? "erro" : "";
}

async function carregar() {
  mostrarMensagem("Carregando...");
  $("grade").innerHTML = "";
  $("paginacao").hidden = true;

  try {
    const dados = await buscarPersonagens(paginaAtual, $("busca").value.trim(), $("status").value);

    if (dados.results.length === 0) {
      mostrarMensagem("Nenhum personagem encontrado.");
      return;
    }

    totalPaginas = dados.info.pages;
    dados.results.forEach((p) => $("grade").appendChild(criarCard(p)));

    mostrarMensagem(`${dados.info.count} personagens encontrados.`);
    $("pagina-info").textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    $("btn-anterior").disabled = paginaAtual === 1;
    $("btn-proxima").disabled = paginaAtual === totalPaginas;
    $("paginacao").hidden = false;
  } catch (e) {
    mostrarMensagem("Não foi possível carregar os personagens. Verifique sua internet e recarregue a página.", true);
  }
}

// ---------- EVENTOS ----------
// busca com pequena espera, para não chamar a API a cada letra digitada
$("busca").addEventListener("input", () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    paginaAtual = 1;
    carregar();
  }, 400);
});

$("status").addEventListener("change", () => {
  paginaAtual = 1;
  carregar();
});

$("btn-anterior").addEventListener("click", () => {
  paginaAtual--;
  carregar();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("btn-proxima").addEventListener("click", () => {
  paginaAtual++;
  carregar();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

carregar();