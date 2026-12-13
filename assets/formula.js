/* Shared, offline typesetting for the paper's short, linear expressions.
   Native MathML positions scripts and accents using the font's MATH table. */
(() => {
  'use strict';
  const math=body=>`<math class="rma-math">${body}</math>`;
  const upright=x=>`<mi mathvariant="normal">${x}</mi>`;
  const variable=x=>`<mi>${x}</mi>`;
  const fence=(value,{stretchy=false,spacing=''}={})=>`<mo class="rma-fence" stretchy="${stretchy}" ${spacing}>${value}</mo>`;
  const transpose=x=>`<msup>${x}${upright('T')}</msup>`;
  function accent(x,a){
    // Give capital stems a little clearance below the overbar.
    const base=/^[QKC]$/.test(x)?`<mpadded height=".77em">${variable(x)}</mpadded>`:variable(x);
    return `<mover accent="true">${base}<mo stretchy="true">${a}</mo></mover>`;
  }
  const indexed=(x,i)=>`<msub>${x}${/^(ab|ba|ij)$/.test(i)
    ? '<mrow>'+Array.from(i,variable).join('')+'</mrow>'
    : i.length===1?variable(i):upright(i)}</msub>`;
  const symbol=x=>{
    if(x==='seconds')return '<mspace width=".2em"/>'+upright('s');
    if(x==='Ĉ'||x==='ŷ')return accent(x==='Ĉ'?'C':'y','ˆ');
    if(x.endsWith('\u0304'))return accent(x[0],'‾');
    if(x==='or'||x==='或')return `<mtext> ${x} </mtext>`;
    if(x==='\u2003')return '<mspace width="1em"/>';
    if(/^\d/.test(x))return `<mn>${x}</mn>`;
    if(/^[ΔΦΨℐ]$/.test(x)||x.length>1)return upright(x);
    if(/^[a-zA-Zα-ω]$/.test(x))return variable(x);
    if('()[]{}'.includes(x))return fence(x);
    return `<mo stretchy="false">${x}</mo>`;
  };
  // Only authored formulas enter here. An underscore binds the next label
  // to one base, so e.g. C_ij and H_RMA keep different index styles.
  function inline(source){
    const tokens=/(seconds|tanh|Head|Attn|or|[QK]\u0304|\d+(?:\.\d+)?|\u2003|[^\s])(?:_([a-zA-Z]+|θ))?(ᵀ)?/gu;
    return source.split('<br>').map(line=>{
      let body='',end=0;
      for(const token of line.matchAll(tokens)){
        const [,base,index,transposed]=token;
        // A small space marks multiplication, while MathML already
        // supplies spacing around binary operators and punctuation.
        if(end&&token.index>end&&/[A-ZΨα-ω)ᵀ\]]/.test(line[end-1])&&/^[A-ZΨα-ω\[k]$/.test(base))
          body+='<mspace width=".14em"/>';
        let node=symbol(base);
        if(index)node=indexed(node,index);
        body+=transposed?transpose(node):node;
        end=token.index+token[0].length;
      }
      return math(body);
    }).join('<br>');
  }

  function attention(){
    const scale=`<mfrac><mrow><mi>Q</mi>${transpose(variable('K'))}</mrow><msqrt><mi>d</mi></msqrt></mfrac>`;
    return math(`<mrow><mi>Attn</mi>${fence('(')}<mi>Q</mi><mo>,</mo><mi>K</mi><mo>,</mo><mi>V</mi>${fence(')')}</mrow>
      <mo>=</mo><mi>softmax</mi><mrow>${fence('(',{stretchy:true})}${scale}${fence(')',{stretchy:true})}</mrow><mspace width=".14em"/><mi>V</mi>`);
  }

  // Keep the live numbers as distinct nodes. Dragging a handle changes
  // exactly two operands without rebuilding the expression.
  function score(pose){
    const term=(id,sub)=>`<mrow class="dt-term">${indexed(variable('R'),sub)}${fence('(',{spacing:'lspace=".07em"'})}<mn data-rotation="${id}"></mn>${fence(')')}</mrow>`;
    return math(`${transpose(accent('q','~'))}<mspace width=".18em"/>${accent('k','~')}<mo>=</mo>
      ${transpose(variable('q'))}<mspace width=".13em"/>${fence('[',{spacing:'rspace=".08em"'})}
      ${term('s',pose?'i':'s')}<mo>⊕</mo>${term('e',pose?'j':'e')}
      ${fence(']',{spacing:'lspace=".08em"'})}<mspace width=".13em"/><mi>k</mi>`);
  }
  function difference(pose,id){
    const v=pose?indexed(variable('t'),id==='s'?'i':'j'):variable(id);
    return math(`${upright('Δ')}${v}<mo>=</mo><mn data-diff="${id}"></mn>`);
  }
  // SVG <text> cannot contain MathML. Use the matching mathematical
  // italic glyphs and a scoped baseline shift for each diagram label.
  const letters={C:'𝐶',K:'𝐾',Q:'𝑄',V:'𝑉',X:'𝑋',a:'𝑎',b:'𝑏',e:'𝑒',i:'𝑖',j:'𝑗',s:'𝑠',t:'𝑡',α:'𝛼'};
  const svgIndex=(name,i)=>`<tspan class="rma-symbols">${letters[name]}<tspan baseline-shift="-24%" font-size="72%">${Array.from(i,c=>letters[c]).join('')}</tspan></tspan>`;
  window.RMAFormula={inline,attention,score,difference,svgIndex};
})();
