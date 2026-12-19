import test from 'node:test';
import assert from 'node:assert/strict';
import member from '../api/member.js';
async function call(action,method,extra={}){
 const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(){},json(data){this.data=data}};
 await member({query:{action},method,cookies:{},headers:{origin:'https://rpoathawale.vercel.app','x-portal':'1','content-type':'application/json'},...extra},res);
 return res;
}
test("member access requires a valid session and same-origin requests",async()=>{
 assert.deepEqual((await call('me','GET')).data,{signed:false});
 assert.equal((await call('admin','GET')).code,405);
 assert.equal((await call('apply','POST',{headers:{}})).code,403);
 assert.equal((await call('card','GET')).code,401);
 assert.equal((await call('login','POST',{body:{credential:'test.test.test'}})).code,401);
 const nonce=await call('challenge','POST');
 assert.match(nonce.headers['Set-Cookie'],/HttpOnly/);
 assert.equal(nonce.data.nonce.length,48);
 assert.match((await call('logout','POST')).headers['Set-Cookie'],/Max-Age=0/);
});
