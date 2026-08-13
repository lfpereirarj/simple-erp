// Redimensiona uma imagem no navegador (canvas) antes do envio: lado maior
// limitado a 1600px, JPEG qualidade 0.85. Se o resultado ainda ficar grande
// demais para uma requisição de API (a Vercel limita o corpo a poucos MB),
// reduz a qualidade progressivamente até caber.
const LADO_MAXIMO = 1600;
const QUALIDADE_INICIAL = 0.85;
const QUALIDADES_DE_RESERVA = [0.7, 0.55, 0.4];
const TAMANHO_MAXIMO_BYTES = 3.5 * 1024 * 1024; // margem de segurança abaixo do limite da Vercel

function tamanhoDataUrlEmBytes(dataUrl) {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  return Math.ceil((base64.length * 3) / 4);
}

export function redimensionarImagem(file) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo não é uma imagem válida.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > LADO_MAXIMO || height > LADO_MAXIMO) {
          if (width >= height) {
            height = Math.round(height * (LADO_MAXIMO / width));
            width = LADO_MAXIMO;
          } else {
            width = Math.round(width * (LADO_MAXIMO / height));
            height = LADO_MAXIMO;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/jpeg', QUALIDADE_INICIAL);
        for (const qualidade of QUALIDADES_DE_RESERVA) {
          if (tamanhoDataUrlEmBytes(dataUrl) <= TAMANHO_MAXIMO_BYTES) break;
          dataUrl = canvas.toDataURL('image/jpeg', qualidade);
        }
        resolve(dataUrl);
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(file);
  });
}
