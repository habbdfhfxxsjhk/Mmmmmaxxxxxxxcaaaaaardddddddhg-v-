// Money in millionths, nearest rounding on each conversion.
const U=1000000n
function amount(s){
 s=String(s).trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace('٫','.')
 if(!/^\d{1,14}(\.\d{1,6})?$/.test(s))throw Error('أدخل مبلغاً موجباً حتى ٦ منازل عشرية')
 let [a,b='']=s.split('.')
 return BigInt(a)*U+BigInt(b.padEnd(6,'0'))
}
function conversion(a,r){
 if(r<=0n)throw Error('سعر الصرف مطلوب')
 return (a*U+r/2n)/r
}
function payroll(x){
 const gross=amount(x.b), rate=amount(x.rate), client=amount(x.client)
 if(!gross||!rate||!client)throw Error('أدخل أصل السحب وسعري التصريف بقيم موجبة')
 function fee(base,k){
  const n=amount(x[k])
  if(x[k+'Unit']==='$')return n
  if(n>100n*U)throw Error('النسبة تتجاوز 100%')
  return (base*n+50n*U)/(100n*U)
 }
 const provider=fee(gross,'provider'),received=gross-provider
 if(received<0n)throw Error('عمولة المزود أكبر من السحب')
 const siteFee=fee(gross,'commission')
 const due=received-siteFee
 if(due<0n)throw Error('العمولات تتجاوز المبلغ')
 const expected=(due*client+U/2n)/U
 return {received,due,expected,provider,siteFee}
}
function entry(x){
 let val=k=>amount(x[k]),usd=k=>x.unit==='USDT'?val(k):conversion(val(k),val('rate'))
 let profit=0n,capital=0n,diff=0n,debt=0n,fx=0n,cost=0n,sales=0n,fee=0n,expense=0n,qty=0n
 switch(x.type){
 case 'charge':
  sales=usd('a');cost=val('b');profit=sales-cost
  if(x.site&&x.unit!=='USDT')fx=sales-conversion(val('a'),val('site'))
  break
 case 'salary':
  if(x.payroll){
   const p=payroll(x)
   if(!val('a')&&p.expected)throw Error('أدخل المبلغ المدفوع فعلاً')
   profit=p.received-conversion(val('a'),val('rate'))
   fx=p.due-conversion(p.expected,val('rate'))
   fee=p.provider
  }else profit=val('b')-usd('a')
  break
 case 'deposit':diff=val('a')-val('b');break
 case 'exchange':qty=conversion(val('a'),val('rate'));break
 case 'send':fee=100000n;profit=-fee;qty=val('a');break
 case 'add':capital=usd('a');break
 case 'expense':expense=usd('a');profit=-expense;break
 case 'owed':case 'due':
  if(val('b')>val('a'))throw Error('التسديد يتجاوز الدين')
  debt=usd('a')-usd('b');break
 default:throw Error('نوع غير معروف')
 }
 return {profit,capital,diff,debt,fx,cost,sales,fee,expense,qty}
}
if(typeof module!=='undefined')module.exports={entry,amount}
