#金沢用水ジオゲッサーをnginxで配信する
#サーバ側の処理は無いので, リポジトリの中身をそのまま置くだけ（要らないものは .dockerignore で外している）
FROM nginx:stable-alpine

COPY . /usr/share/nginx/html/

EXPOSE 80
