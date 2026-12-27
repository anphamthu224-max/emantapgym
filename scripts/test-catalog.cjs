// Run with node scripts/test-catalog.cjs. No network or Sheet edits.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const js = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const caption = "Mấy bà ơi con áo yếm này tôn vai cực, áo 199, quần 259, cả set chỉ 399 nha.";
const row = (ok, name, price, desc) => ({
  c: [ok, "", name, "Set đồ tập", "", price, "Nhận order", "", "", desc, "https://example.org/photo.jpg"].map(v=>({v}))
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
vm.runInNewContext(js.slice(0,end) + "Object.assign(window,{catalogLabels,prepareProduct,fetchFromGoogleSheetDirect,state,getFilteredProducts,cardPrice});})();", sandbox);
const {catalogLabels,prepareProduct,fetchFromGoogleSheetDirect,state,getFilteredProducts,cardPrice} = sandbox.window;
const labels = Object.entries(catalogLabels);
for (const [key,[name,title,priceText,price]] of labels) {
  const p = prepareProduct({name,priceText,images:[key],category:"Set đồ tập"});
  assert.equal(p.name,title);
  assert.equal(p.displayPrice,price);
  assert.equal(p.offers.map(o=>o.label).join(" · ") || "Hỏi giá", price);
}
const cases = [
  ["Mẫu đồ tập mới","","giày 5 ngón size 36-41, 540.000đ","540K","Giày tập 5 ngón"],
  ["Mẫu đồ tập mới","","Quần đùi da báo 179K, đơn từ 500k freeship","179K","Quần đùi da báo"],
  ["Áo yếm","199K","Áo 199K, quần 259K, set 399K","Áo 199K · Quần 259K · Set 399K"],
  ["Set Noel","Set 529k (Áo 299k · Quần 309k)","","Set 529K · Áo 299K · Quần 309K"],
  ["Bra","139","Giá 169k","139K"],
  ["Quần","279k (mua 2sp giảm 10k/sp)","","279K"],
  ["Áo","199-259k","","199K–259K"],
  ["Áo","từ 2xx","","Từ 2xxK"],
  ["Áo","1.299.000 đ","","1299K"],
  ["Áo","269.000 VNĐ","","269K"],
  ["Bra","","7-14 ngày, 50kg, 39 màu, giảm 20K, phí ship 30k","Hỏi giá"],
  ["Quần","","Mua 2 giảm 10K, size 36-41","Hỏi giá"],
  ["Set","Hỏi giá","Áo 139k","Hỏi giá"],
  ["Áo","389","Áo 199K, quần 259K, set 399K","389K"],
  ["Set","jump: 529 / áo khoác: 329\ncả set cùng màu + size: only 779","","Jumpsuit 529K · Áo khoác 329K · Set 779K"]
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
  assert.equal(items[1].displayPrice,"269K");
  for(const [band,expected] of [["0-200","Áo 199K"],["200-300","Quần 259K"],["300-400","Set 399K"],["400-Infinity",undefined]]){
    state.band=band;
    const results=getFilteredProducts();
    assert.equal(results.length ? cardPrice(results[0]) : undefined,expected);
  }
  console.log("OK",labels.length,"existing items,",cases.length,"new examples, both Sheet tabs, approval, 4 filters");
})().catch(err=>{console.error(err);process.exitCode=1});
