# Ligar o álbum ao vivo no Supabase

O projeto `create-things` já existe no Supabase, em São Paulo, com as tabelas e as regras instaladas, e o `config.js` já aponta para ele. Falta só a parte 3, a sua conta de organizador. As partes 1, 2 e 4 ficam aqui para o caso de refazer do zero em outro projeto.

## 1. Criar o projeto
1. Entre em https://supabase.com com a sua conta e crie um projeto. Em região, escolha São Paulo.
2. Guarde a senha do banco num lugar seguro. O site não usa essa senha.

## 2. Criar as tabelas e as regras
1. No projeto, abra **SQL Editor** e crie uma consulta nova.
2. Copie todo o arquivo `album.sql`, cole e clique em **Run**. Pode rodar de novo sem perder nada.

## 3. Criar a sua conta de organizador
1. Em **Authentication, Users**, adicione um usuário com o seu e-mail e uma senha, já confirmado.
2. Nas configurações de **Authentication**, desligue **Allow new users to sign up**. Assim ninguém mais cria conta. Os convidados não precisam de conta.

## 4. Ligar o site
1. Clique em **Connect** no alto do projeto. Ali estão o endereço e a chave **publishable**.
2. Abra `config.js` e cole os dois entre as aspas de `url` e `chave`.
3. A chave publishable pode ficar no site. A **secret** e a **service_role** nunca entram nele.

## 5. Publicar
O convidado só consegue abrir o QR code se o site estiver na internet, em um endereço com https. Publique a pasta `varal-app` inteira e gere o QR code já pelo endereço publicado. Um QR code impresso antes disso não vai funcionar.

## Antes do evento
- Mande uma foto pelo seu celular usando a rede móvel, aprove e veja se ela chega ao telão.
- Entre no painel do Supabase na véspera. Projetos gratuitos parados por alguns dias podem ser pausados.
- O plano gratuito guarda 1 GB de fotos e permite 5 GB de transferência por mês. Cada foto ocupa perto de 0,7 MB, e cada álbum aceita até 600.

## Depois do evento
Em **Convidar, Apagar o álbum**, as fotos dos convidados saem da internet. As que você aprovou continuam no carrossel.

## Quem vê o quê
- **Convidado:** só envia. Não vê, não troca e não apaga nada, nem o que mandou.
- **Você:** vê e aprova apenas os seus álbuns.
- **Fotos:** ficam em espaço fechado e abrem por links que vencem em duas horas. A localização gravada na foto é retirada no celular, antes do envio.
