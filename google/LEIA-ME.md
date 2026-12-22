# Ligar o Google Drive

Leva uns dez minutos, é gratuito e só precisa ser feito uma vez. No fim você cola dois valores no arquivo `config.js`.

O Google muda os nomes das telas de vez em quando. Se um botão não estiver igual, procure o nome mais parecido.

## 1. Criar o projeto
1. Entre em https://console.cloud.google.com com a sua conta e crie um projeto. Pode chamar de Create Things.
2. Em **APIs e serviços, Biblioteca**, ative estas duas, uma de cada vez: **Google Picker API** e **Google Drive API**.

## 2. Preencher a tela de permissão
1. Abra **Google Auth Platform, Branding**. Preencha o nome do site e o seu e-mail.
2. Em **Audience**, escolha **External**. Em **Test users**, adicione o e-mail de quem vai usar o site.
3. Em **Data Access**, adicione a permissão `drive.file`. Com ela, o site só enxerga as fotos que a pessoa escolher, nunca o Drive inteiro.

## 3. Criar o ID do cliente
1. Em **Clients**, crie um cliente do tipo **Web application**.
2. Em **Authorized JavaScript origins**, adicione `https://0luccamaia.github.io` e `http://localhost:8793`, sem barra no fim. O primeiro é só até o `.io`, sem o `/create-things`.
3. Copie o **Client ID**. Ele termina em `.apps.googleusercontent.com`. O site não usa o "client secret": não cole esse valor em lugar nenhum.

## 4. Criar a chave de API
1. Em **APIs e serviços, Credenciais**, crie uma **chave de API**.
2. Limite a chave por **sites** e coloque estes endereços: `https://0luccamaia.github.io/*`, `http://localhost:8793/*` e `https://docs.google.com/*`. Sem o endereço docs.google.com, a janela do Google não abre.
3. Limite também por **API**, marcando **Google Picker API**.

## 5. Colar no site
Abra `config.js` e preencha, dentro de `google`:
- `cliente`: o Client ID do passo 3
- `chave`: a chave de API do passo 4

Os dois ficam visíveis para quem abrir o site, e isso é normal. O que protege são os limites dos passos 3 e 4.

Recarregue a página e clique em **Google Drive**.

## Se não abrir
- **O Google recusa o login ou diz que o navegador não é seguro:** abra o site no Chrome ou no Edge. Ele costuma bloquear login dentro de outros aplicativos. Os carrosséis ficam guardados em cada navegador, então os que você fez em um não aparecem no outro.
- **"origin_mismatch":** o endereço da barra do navegador precisa ser igual ao do passo 3, inclusive o número no fim.
- **"API developer key is invalid":** confira os endereços e a API do passo 4.
- **Acesso bloqueado para outra pessoa:** adicione o e-mail dela em **Test users**. Para abrir a qualquer pessoa, use **Publish app** em **Audience**.
- **Foto HEIC do iPhone:** o site só abre JPG, PNG e WebP.
