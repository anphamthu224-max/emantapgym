// Run with node scripts/test-catalog.cjs. No network or Sheet edits.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const js = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const caption = "Mấy bà ơi con áo yếm này tôn vai cực, áo 199, quần 259, cả set chỉ 399 nha.";
const row = (ok, name, price, desc) => ({
  c: [ok, "", name, "Set đồ tập", "", price, "Nhận order", "", "", desc, "https://example.org/photo.jpg","https://www.threads.com/@shop/post/example"].map(v=>({v}))
});
const sheets = {
  MauDoTap: [row(false,"Mẫu chưa duyệt","149k",""),row(true,caption.slice(0,72),"",caption)],
  DaDuyet: [row(true,"Quần legging","269000","Chỉ 299K")]
};
const sandbox = {
  window: {}, localStorage: {getItem:()=>null},
  fetch: async url => ({
    ok: true,
    text: async () => JSON.stringify({table:{rows:sheets[new URL(url).searchParams.get("sheet")] || []}})
  })
};
const end = js.lastIndexOf("  applyBranding();");
assert(end > 0);
vm.runInNewContext(js.slice(0,end) + "Object.assign(window,{catalogLabels,prepareProduct,fetchFromGoogleSheetDirect,state,getFilteredProducts,cardPrice,cardPriceHtml,sheetRows,escapeText,setDetails});})();", sandbox);
const {catalogLabels,prepareProduct,fetchFromGoogleSheetDirect,state,getFilteredProducts,cardPrice,cardPriceHtml,sheetRows,escapeText,setDetails} = sandbox.window;
const labels = Object.entries(catalogLabels);
for (const [key,[name,title,priceText,price]] of labels) {
  const p = prepareProduct({name,priceText,images:[key],category:"Set đồ tập"});
  assert.equal(p.name,title);
  assert.equal(p.displayPrice,price);
  assert.equal(p.offers.map(o=>o.label).join(" · ") || "Hỏi giá", price);
}
const manual = 'Mấy bà ơi áo "Body" & quần tập dài 2027 siêu xinh <3';
const exact = "Set 399K · Áo 199K";
for (const [key,[name,title,priceText,price]] of labels) {
  const source = {name,priceText,images:[key],category:"Set đồ tập",description:caption};
  for (const changes of [{name:manual},{priceText:exact},{name:manual,priceText:exact}]) {
    const p = prepareProduct({...source,...changes});
    assert.equal(p.name,changes.name || title);
    assert.equal(p.displayPrice,changes.priceText || price);
    assert.equal(p.description,caption);
    if (changes.priceText) {
      state.band="0-200";
      assert.equal(cardPrice(p),"Lẻ từ 199K\nSet 399K");
      state.band="";
    }
  }
}
const edited = prepareProduct({name:manual,priceText:"Nhắn check giá",description:caption,category:"Set đồ tập",threadsUrl:"https://www.threads.com/@shop/post/example"});
assert.equal(edited.name,manual);
assert.equal(edited.displayPrice,"Nhắn check giá");
assert.equal(edited.offers.length,0);
assert.equal(escapeText('A < B & "C"'),'A &lt; B &amp; &quot;C&quot;');
const csv = 'Duyệt,B,C,D,E,F,G,H,I,J,K\r\nTRUE,,"Áo ""A"", cỡ S",,,269,,,,"một\nhai",photo';
const [{c}] = sheetRows(csv);
assert.equal(c[2].v,'Áo "A", cỡ S');
assert.equal(c[5].v,"269");
assert.equal(c[9].v,"một\nhai");
const cases = [
  ["","","giày 5 ngón size 36-41, 540.000đ","540K","Giày tập 5 ngón"],
  ["","","Quần đùi da báo 179K, đơn từ 500k freeship","179K","Quần đùi da báo"],
  ["Áo yếm","199K","Áo 199K, quần 259K, set 399K","199K"],
  ["Set Noel","","Set 529k (Áo 299k · Quần 309k)","Set 529K · Áo 299K · Quần 309K"],
  ["Bra","139","Giá 169k","139"],
  ["Quần","","279k (mua 2sp giảm 10k/sp)","279K"],
  ["Áo","199-259k","","199-259k"],
  ["Áo","","từ 2xx","Từ 2xxK"],
  ["Áo","","1.299.000 đ","1299K"],
  ["Áo","","269.000 VNĐ","269K"],
  ["Bra","","7-14 ngày, 50kg, 39 màu, giảm 20K, phí ship 30k","Hỏi giá"],
  ["Quần","","Mua 2 giảm 10K, size 36-41","Hỏi giá"],
  ["Set","Hỏi giá","Áo 139k","Hỏi giá"],
  ["Áo","389","Áo 199K, quần 259K, set 399K","389"],
  ["Set","","jump: 529 / áo khoác: 329\ncả set cùng màu + size: only 779","Jumpsuit 529K · Áo khoác 329K · Set 779K"]
];
for(const [name,priceText,description,price,title] of cases){
  const p = prepareProduct({name,priceText,description,category:"Set đồ tập"});
  assert.equal(p.displayPrice,price);
  if(title) assert.equal(p.name,title);
}
(async()=>{
  const {items} = await fetchFromGoogleSheetDirect("mock");
  state.products = items.map(prepareProduct);
  assert.equal(items.length,2);
  assert.equal(items[0].name,"Set áo yếm + quần tập");
  assert.equal(items[0].description,caption);
  assert.equal(items[1].displayPrice,"269000");
  for(const [band,expected] of [["0-200","Áo 199K"],["200-300","Quần 259K"],["300-400","Set 399K"],["400-Infinity",undefined]]){
    state.band=band;
    const results=getFilteredProducts();
    assert.equal(results.length ? cardPrice(results[0]) : undefined,expected);
  }
  console.log("OK",labels.length,"existing items,",cases.length,"new examples, both Sheet tabs, approval, 4 filters");
})().catch(err=>{console.error(err);process.exitCode=1});

const example = prepareProduct({name:"Set mùa hè",category:"Set đồ tập",priceText:"Set 309k (Áo 199k · Quần 180k)",description:"Set 309K\nÁo 199K\nQuần 180K\nGiảm 10K khi mua 2 set"});
const preview = setDetails(example);
assert.equal(preview.price, "Quần 180k\nÁo 199k\nSet 309k");
assert.equal(preview.description, "Quần 180K\nÁo 199K\nSet 309K\nGiảm 10K khi mua 2 set");
state.band="";
assert.equal(cardPrice(example), "Lẻ từ 180K\nSet 309K");
const cardTest = priceText => cardPrice(prepareProduct({name:"Set",category:"Set đồ tập",priceText}));
assert.equal(cardTest("Set đùi 499K · Áo 319K · Quần đùi 269K · Set loe 599K"),"Lẻ từ 269K\nSet từ 499K");
assert.equal(cardTest("Set 350K"),"Set 350K");
assert.equal(cardTest("Hỏi giá"),"Hỏi giá");
assert.equal(cardTest("Áo 199K khi mua set 399K"),"Áo 199K khi mua set 399K");
assert.equal(setDetails({...example,categories:["Áo tập"],offers:[]}).description,example.description);
assert.equal(setDetails({...example,displayPrice:"Hỏi shop để chọn set"}).price,"Hỏi shop để chọn set");

assert.equal(cardPriceHtml(example), '<strong class="retail-price">Lẻ từ 180K</strong>\nSet 309K');
assert.equal(cardPriceHtml(prepareProduct({name:"Áo tập",category:"Áo tập",priceText:"199K"})), "199K");
