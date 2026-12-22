





export function innSteps(keeper, price, x = null, opts = {}) {
const hello = ['say', keeper, `旅人の宿屋へようこそ。\n一晩${price}ゴールドですが、おとまりになりますか？`];
const stay = [['inn', price, keeper]];
const no = [['say', keeper, 'またのおこしをお待ちしております。']];
const noon = [['inn', price, keeper, 'noon']];
if (x?.helper) return [hello, ['choice', `泊まる？（${price}ゴールド）`, ['はい', 'いいえ'], [stay, no]]];
if (x?.night) {
if (opts.noon) return [hello, ['choice', `泊まる？（${price}ゴールド）`, ['はい（朝まで）', 'いいえ', '昼まで休む'], [stay, no, noon]]];
return [hello, ['choice', `泊まる？（${price}ゴールド）`, ['はい', 'いいえ'], [stay, no]]];
}
const labels = ['はい（朝まで）', 'いいえ', '夜まで休む'];
const branches = [stay, no, [['inn', price, keeper, 'night']]];
if (opts.noon) {
labels.push('昼まで休む');
branches.push(noon);
}
return [hello, ['choice', `泊まる？（${price}ゴールド）`, labels, branches]];
}
