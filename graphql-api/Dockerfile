#node.js
FROM node:18-alpine
WORKDIR /app
# copying package.json to install dependencies
COPY package.json .
RUN npm install
# copy the rest (index.js ex) #
COPY . .  
# container listen on 4001 and start server
EXPOSE 4002
CMD ["node", "index.js"]