const paths={
plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',
basket:'M2 10h20l-2.3 9c-.2.9-1 1.5-2 1.5H6.2c-1 0-1.6-.5-1.9-1.5L2 10Zm4 0 4-7m8 7-4-7M9 14v3m6-3v3',
heart:'M20.5 4.8c-2.3-2.3-6.1-2.1-8.5.6C9.4 2.7 5.8 2.5 3.5 4.8c-5.1 5.3 1.4 11.6 7.8 16.1q.7.45 1.4 0C19 16.4 25.6 10.1 20.5 4.8Z',
spark:'M10 4Q10.8 12 18 13Q11 14 10 22Q9 14 2 13Q9.2 12 10 4ZM19 2v6m-3-3h6M4 2v4M2 4h4',
fridge:'M5 20V5a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Zm0-10h14M8.5 6v1m0 6v2M8 21v1m8-1v1',
edit:'M12 20.5h9M3 21l1-5L17.3 2.8q1.1-1 2.2 0l1.7 1.7q1.1 1.1 0 2.2L8 20Zm12-16 4 4',
trash:'M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 2 1h8q2 0 2-1l1-14m-9 4v7m4-7v7',
down:'m6 9 6 6 6-6',
sort:'M3 6h11M3 12h8M3 18h5m10-14v16m-4-4 4 4 4-4',
filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
check:'m4 12 5 5L20 6',
clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6.5V12l3.5 2',
chef:'M6 14a5 5 0 1 1 1.3-9 5.5 5.5 0 0 1 9.4 0A5 5 0 1 1 18 14v7H6v-7Zm0 3h12',
leaf:'M5 19C-1 10 7 4 21 3c.5 14-4.5 20-16 16ZM3 22l12-12',
meal:'M2 13h20c0 4-4 8-10 8S2 17 2 13ZM7 9c2-3-2-3 0-6m5 6c2-3-2-3 0-6m5 6c2-3-2-3 0-6',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
pin:'m16 3 5 5M5 19l5-5m5-10-7 5H4l11 11v-4l5-7Z',
restore:'M3 11a9 9 0 1 1 2.5 7M3 4v7h7',
book:'M3 6q0-3 3-3h14v15H6a2 2 0 0 0 0 4h14M3 6v14M8 8h7m-7 4h5',
}
export const ic=(key,size=20,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}"><path d="${paths[key]}"/></svg>`
const art=['番茄','鸡蛋','土豆','小青菜','香菇','豆腐','米饭','面条','黄瓜','西兰花','洋葱','胡萝卜','玉米','鸡胸肉','牛肉','虾仁','南瓜','小米','燕麦片','牛奶','香蕉','菠菜','瘦猪肉','茄子']
export const ing=food=>`<img class="food" src="assets/i${art.indexOf(food)}.webp" alt="">`
