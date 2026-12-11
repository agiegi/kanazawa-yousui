#金沢用水ジオゲッサーをnginxで配信する
#サーバ側の処理は無いので, app/ の中身をそのまま置くだけ
FROM nginx:stable-alpine

#app/ をnginxの公開フォルダにコピーする
COPY app/ /usr/share/nginx/html/

EXPOSE 80
