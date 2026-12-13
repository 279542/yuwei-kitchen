// 数据依次为可食部克数、蛋白质、碳水、脂肪、能量、出处。先合计再舍入。
export const refs={
 js:['江苏省中小学校膳食营养与食品安全指南 · 食物交换表','https://jyt.jiangsu.gov.cn/module/download/downfile.jsp?classid=0&filename=74496a57be7b40ac95a969671505f8a6.pdf#page=33'],
 nh:['国家卫生健康委 · 常见食物交换表（附录 2）','https://www.nhc.gov.cn/sps/c100087/202604/a69d2fce21e040dc96cbc40b923a06d3/files/附件1.成人脑卒中食养指南（2026年版）-20260422152158566.pdf#page=16'],
 kcal:['能量折算系数','https://www.nhc.gov.cn/ewebeditor/uploadfile/2017/10/20171017152901174.pdf#page=11'],
 guide:['中国居民膳食指南（2022）· 平衡膳食八准则','https://dg.cnsoc.org/article/04/J4-AsD_DR3OLQMnHG0-jZA.html'],
 dri:['中国居民膳食营养素参考摄入量（2023 版）','https://www.cnsoc.org/drpostand/'],
 pro:['成人蛋白质参考量 · 亭湖区科协','https://www.tinghu.gov.cn/art/2024/2/21/art_31891_4152869.html']
}
export const source=s=>refs[s]||['日本食品标准成分表 · '+s.split('_')[1],'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO='+s]
// 江苏指南附件 3.2、3.3 的标题按每 100 克可食部列示，区别于采购毛重。
export const table={
 馒头:[80,5.4,36.5,.9],红薯:[160,2.3,41.1,.3],花卷:[80,5.2,36.9,.8],粉丝:[50,.4,42.8,.1],
 白萝卜:[100,.7,4.2,.1],韭菜:[100,2.7,5,.4],大白菜:[100,1.8,3.8,.2],莲藕:[100,1.4,13.1,.2],彩椒:[100,1.6,7.7,.2],
 羊肉:[55,10.2,.9,3.6],鱼丸:[50,6.7,4,2.4],
 酸奶:[120,3.4,15.7,3.2],豆浆:[580,17.5,7,9.3],豆腐干:[120,17.5,11.3,13.3],黄豆:[50,17.5,17.1,8],
 苹果:[100,.5,16.1,.2],梨:[100,.4,16,.1],鲜枣:[100,1.3,35.1,.3],猕猴桃:[100,1,17.5,.7],橙子:[100,1.1,15,.3],荔枝:[100,1.2,22.7,.3],柚子:[100,1.2,13.8,.3],西瓜:[100,.8,11.5,.5],石榴:[100,2.3,32.5,.4],
 番茄:[100,.6,3.2,.1],土豆:[215,5.6,38,.4],小青菜:[100,1.5,2.6,.3],黄瓜:[100,.9,3.2,.2],洋葱:[100,1.2,10,.2],胡萝卜:[100,1,8.4,.2],玉米:[155,6.2,35.2,1.9],牛肉:[50,10.2,.3,4.4],面条:[50,5.7,38,.4],南瓜:[100,.8,6.2,.1],小米:[50,4.3,36.6,1.6],牛奶:[100,3.4,5.1,3.7],香蕉:[100,1.1,22.5,.2,93,'07_07107_7'],瘦猪肉:[50,10.2,.8,3.1],茄子:[100,1.2,5.3,.2],
 鸡蛋:[100,12.2,.4,10.2,142,'12_12004_7'],菠菜:[100,2.2,3.1,.4,18,'06_06267_7'],鸡胸肉:[100,23.3,.1,1.9,105,'11_11220_7'],西兰花:[100,5.4,6.6,.6,37,'06_06263_7'],香菇:[100,3.1,6.4,.3,25,'8_08039_8'],虾仁:[100,19.6,.7,.6,82,'10_10415_7'],燕麦片:[100,13.7,69.1,5.7,350,'01_01004_6'],
 北豆腐:[90,11,1.8,4.3,90,'nh'],南豆腐:[150,9.3,3.9,3.8,90,'nh'],米饭:[75,2,19.4,.2,90,'nh'],食用油:[100,0,0,100,900,'kcal']
}
const unit={番茄:150,鸡蛋:50,土豆:150,香菇:18,米饭:150,黄瓜:160,西兰花:250,洋葱:180,玉米:120,胡萝卜:100,香蕉:100}
const oils=[12,10,8,2,8,10,8,2,12,10,3,8,10,8,8,10,10,4,0,0,3,10,8,10,0,2,0,4,8,0]
export const labels={黄豆:'干黄豆',粉丝:'干粉丝',红薯:'红心红薯',米饭:'熟米饭',面条:'干挂面',小青菜:'小白菜',玉米:'鲜玉米粒',鸡蛋:'去壳鸡蛋',牛奶:'全脂牛奶',香菇:'鲜香菇',鸡胸肉:'去皮鸡胸',小米:'小米（干）',燕麦片:'原味燕麦片'}
export const classes={'谷薯':['馒头','红薯','花卷','粉丝','米饭','面条','玉米','土豆','小米','燕麦片'],'蔬菜':['白萝卜','韭菜','大白菜','莲藕','彩椒','番茄','小青菜','香菇','黄瓜','西兰花','洋葱','胡萝卜','南瓜','菠菜','茄子'],'鱼肉蛋':['羊肉','鱼丸','鸡蛋','虾仁','牛肉','鸡胸肉','瘦猪肉'],'奶豆':['酸奶','豆浆','豆腐干','黄豆','豆腐','牛奶'],'水果':['苹果','梨','鲜枣','猕猴桃','橙子','荔枝','柚子','西瓜','石榴','香蕉']}
export const groupsOf=fs=>Object.keys(classes).filter(k=>classes[k].some(f=>fs.includes(f)))
export const scale=({k,p,c,f},n)=>({k:k*n,p:p*n,c:c*n,f:f*n})
export const plus=(a,b)=>({k:a.k+b.k,p:a.p+b.p,c:a.c+b.c,f:a.f+b.f})
export const sum=rows=>rows.reduce(plus,{k:0,p:0,c:0,f:0})
export function nutrient(food,g,tofu='北豆腐'){
 const key=food==='豆腐'?tofu:food
 const [weight,p,c,f,k=(p+c)*4+f*9,ref='js']=table[key]
 return {food,label:labels[key]||key,g,ref,...scale({p,c,f,k},g/weight)}
}
export function calculate(ds,{people=2,grams={},tofu='北豆腐'}={}){
 const weights={}
 for(const d of ds){
  for(const i of [...d.items,{food:'食用油',n:oils[d.id],unit:'克'}]){
   const raw=i.n*(i.unit==='克'?1:unit[i.food])
   weights[i.food]=(weights[i.food]||0)+(grams[d.id]?.[i.food]??raw)*people/2
  }
 }
 const rows=Object.entries(weights).map(([name,g])=>nutrient(name,g,tofu)),foods=Object.keys(weights).filter(f=>f!=='食用油')
 const total=sum(rows),per=scale(total,1/people),groups=groupsOf(foods)
 return {rows,total,per,foods,groups,balanced:groups.includes('谷薯')&&groups.includes('蔬菜')&&(groups.includes('鱼肉蛋')||groups.includes('奶豆'))}
}
export const dayKey=(date=new Date())=>new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
export const packaged=(k,unit,p,c,f,q)=>scale({k:unit==='kJ'?k/4.184:k,p,c,f},q/100)
