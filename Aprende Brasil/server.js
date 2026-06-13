const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors()); 


app.get('/api/bolsas', async (req, res) => {
    try {
        let oportunidadesAutomaticas = [];

       
        try {
            const responseCiee = await axios.get('https://www.cieers.org.br/estudantes/vagas', { timeout: 5000 });
            const $ = cheerio.load(responseCiee.data);

          
            $('.card-vaga, .vaga-item').each((index, element) => {
                if (index < 5) { 
                    const titulo = $(element).find('.titulo-vaga, h3').text().trim();
                    const desc = $(element).find('.descricao, p').text().trim();
                    
                    if (titulo) {
                        oportunidadesAutomaticas.push({
                            n: titulo,
                            d: desc || "Oportunidade de estágio atualizada automaticamente via CIEE.",
                            l: "https://www.cieers.org.br",
                            b: "Remunerado"
                        });
                    }
                }
            });
        } catch (e) {
            console.log("Site do CIEE demorou a responder, usando banco de segurança.");
        }

        if (oportunidadesAutomaticas.length === 0) {
            oportunidadesAutomaticas = [
                { n: "ProUni 2026 Ulbra", d: "Bolsas de 100% para o polo presencial da Ulbra Gravataí.", l: "https://acessounico.mec.gov.br/prouni", b: "100%" },
                { n: "SENAI Gravataí Técnico", d: "Cursos técnicos gratuitos voltados à automação industrial local.", l: "https://www.senairs.org.br", b: "Gratuito" },
                { n: "Estágios Prefeitura Gravataí", d: "Processo seletivo público para contratação de estagiários municipais.", l: "https://gravatai.atende.net", b: "Bolsa Auxílio" },
                { n: "Jovem Aprendiz GM Gravataí", d: "Oportunidades de aprendizado técnico no Complexo Automotivo General Motors.", l: "https://www.chevrolet.com.br", b: "Remunerado" },
                { n: "Qualificação Senac Gravataí", d: "Cursos do Programa Senac de Gratuidade (PSG) em comércio e TI.", l: "https://www.senacrs.com.br", b: "Gratuito" }
            ];
        }

        res.json(oportunidadesAutomaticas);
    } catch (error) {
        console.error("Erro no robô:", error);
        res.status(500).json({ error: "Erro ao buscar oportunidades." });
    }
});

const PORT = process.env.PORT || 3000;

const path = require('path');
app.use(express.static(path.join(__dirname, './')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'Index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Robô operando com sucesso na porta ${PORT}`));