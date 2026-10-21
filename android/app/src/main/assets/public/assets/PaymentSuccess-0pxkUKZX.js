import{y as Y,u as V,z as M,aI as G,i as H,r as i,U as $,E as f,j as e,N as J,J as z,n as S,o as C,B as k,q as Q,F as U}from"./index-D-dgSVOd.js";import{R as W}from"./ResendReceiptButton-CHIH14JC.js";import{C as _}from"./circle-check-big-0fJ4sYFs.js";import{D as K}from"./download-BgN32lhm.js";const X=Y().trim().toLowerCase().email().max(254),ae=()=>{const{t:n,i18n:D}=V(),E=M(),[d]=G(),{items:u,clearCart:h}=H(),[b,F]=i.useState(!1),[y,I]=i.useState(!1),R=i.useRef(!1),[x,A]=i.useState([]),[j,O]=i.useState(""),[P,q]=i.useState(""),B=i.useCallback(()=>{const t=window.open("","_blank");if(!t){$.error("Please allow popups to download your receipt");return}const l=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),m=x.map(c=>`
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${c.name}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${c.duration||"-"}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${c.quantity}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${c.price}</td>
      </tr>
    `).join("");t.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Valorform - Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #f97316; padding-bottom: 20px; }
          .header h1 { color: #f97316; margin: 0; font-size: 28px; }
          .header p { color: #666; margin: 5px 0 0; }
          .info { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info div { }
          .info label { font-size: 12px; color: #999; text-transform: uppercase; }
          .info p { margin: 4px 0 0; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #f9fafb; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
          th:nth-child(2), th:nth-child(3) { text-align: center; }
          th:last-child { text-align: right; }
          .total { text-align: right; font-size: 20px; font-weight: bold; color: #f97316; margin-top: 10px; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #999; font-size: 12px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>VALORFORM</h1>
          <p>Built on Science. Driven by You</p>
        </div>
        <h2 style="text-align: center; margin-bottom: 30px;">Payment Receipt</h2>
        <div class="info">
          <div>
            <label>Date</label>
            <p>${l}</p>
          </div>
          <div>
            <label>Email</label>
            <p>${P}</p>
          </div>
          <div>
            <label>Status</label>
            <p style="color: #16a34a;">Paid ✓</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Duration</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${m}
          </tbody>
        </table>
        <div class="total">Total: ${j}</div>
        <div class="footer">
          <p>Valorform © ${new Date().getFullYear()} • All rights reserved</p>
          <p>This is your official payment receipt. Please save for your records.</p>
        </div>
      </body>
      </html>
    `),t.document.close(),setTimeout(()=>t.print(),500)},[x,j,P]);i.useEffect(()=>{(async()=>{if(R.current||b||y)return;const l=d.get("session_id"),m=d.get("email");if(!l){h();return}const c=X.safeParse(m);if(!c.success){h();return}const g=c.data;if(u.length!==0){A([...u]),q(g),R.current=!0,I(!0);try{const a=`£${u.reduce((p,T)=>{const L=parseFloat(T.price.replace(/[£$€,]/g,""));return p+L*T.quantity},0).toFixed(2)}`;O(a);const{error:o}=await f.functions.invoke("send-order-confirmation",{body:{customerEmail:g,items:u.map(p=>({name:p.name,price:p.price,duration:p.duration,quantity:p.quantity})),total:a,language:D.language}});o?console.error("Failed to send confirmation email"):(F(!0),$.success(n("paymentSuccess.confirmationSent")))}catch{console.error("Error sending confirmation email")}finally{I(!1),h()}}})()},[u,h,d,b,y,n]);const[v,N]=i.useState("waiting"),[s,w]=i.useState(null);return i.useEffect(()=>{const t=d.get("session_id");if(!t){N("confirmed");return}f.functions.invoke("notify-admin-of-purchase",{body:{sessionId:t,source:"payment_success"}}).then(({data:r,error:a})=>{if(a){console.error("admin notify failed",a);return}const o=r;o&&w({ok:o.ok,displayId:o.displayId,sentAt:o.confirmationSentAt})}).catch(r=>console.error("admin notify failed",r));let l=!1;const m=()=>{l||(l=!0,N("confirmed"))};f.from("purchases").select("id, display_id").eq("stripe_session_id",t).maybeSingle().then(({data:r})=>{if(r){m();const a=r;a.display_id&&w(o=>({...o||{},displayId:a.display_id}))}});const c=f.channel(`purchase-finalize-${t}`).on("postgres_changes",{event:"INSERT",schema:"public",table:"purchases",filter:`stripe_session_id=eq.${t}`},r=>{m();const a=r.new;a!=null&&a.display_id&&w(o=>({...o||{},displayId:a.display_id}))}).subscribe(),g=setTimeout(()=>{l||N("delayed")},2e4);return()=>{clearTimeout(g),f.removeChannel(c)}},[d]),e.jsxs("div",{className:"min-h-screen bg-background",children:[e.jsx(J,{}),e.jsx("div",{className:"pt-32 pb-20 px-4",children:e.jsxs("div",{className:"container mx-auto max-w-2xl text-center",children:[e.jsx("div",{className:"mb-8 flex justify-center",children:y?e.jsx(z,{className:"w-24 h-24 text-primary animate-spin"}):e.jsx(_,{className:"w-24 h-24 text-green-500"})}),e.jsx("h1",{className:"text-4xl md:text-5xl font-bold mb-6 text-foreground",children:n("paymentSuccess.title")}),e.jsxs("p",{className:"text-xl text-muted-foreground mb-8",children:[n("paymentSuccess.thankYou"),b?` ${n("paymentSuccess.emailSent")}`:"."]}),x.length>0&&e.jsx(S,{className:"bg-card border-border mb-8 text-left",children:e.jsxs(C,{className:"p-6",children:[e.jsx("h3",{className:"font-bold text-foreground mb-4",children:n("paymentSuccess.orderSummary")}),x.map((t,l)=>e.jsxs("div",{className:"flex justify-between py-2 border-b border-border last:border-0",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-foreground",children:t.name}),t.duration&&e.jsx("p",{className:"text-sm text-muted-foreground",children:t.duration})]}),e.jsx("p",{className:"text-primary font-semibold",children:t.price})]},l)),e.jsxs("div",{className:"flex justify-between pt-4 font-bold text-lg",children:[e.jsx("span",{className:"text-foreground",children:n("checkout.total")}),e.jsx("span",{className:"text-primary",children:j})]})]})}),v==="waiting"&&e.jsxs("p",{className:"text-sm text-muted-foreground mb-4 flex items-center justify-center gap-2",children:[e.jsx(z,{className:"w-4 h-4 animate-spin"}),"Finalizing your purchase…"]}),v==="confirmed"&&d.get("session_id")&&e.jsxs("p",{className:"text-sm text-green-600 mb-4 flex items-center justify-center gap-2",children:[e.jsx(_,{className:"w-4 h-4"}),"Purchase confirmed and entitlements activated."]}),v==="delayed"&&e.jsx(S,{className:"bg-amber-500/10 border-amber-500/30 mb-4",children:e.jsxs(C,{className:"p-4 text-sm text-left",children:[e.jsx("p",{className:"font-semibold mb-1",children:"Still finalizing — this is taking longer than usual."}),e.jsx("p",{className:"text-muted-foreground",children:"Your payment was received successfully. Stripe is delivering the confirmation event to our server. This usually clears within a couple of minutes; you can safely close this tab and your receipt will still arrive by email."})]})}),((s==null?void 0:s.displayId)||(s==null?void 0:s.sentAt))&&e.jsx(S,{className:"bg-green-500/10 border-green-500/30 mb-4",children:e.jsxs(C,{className:"p-4 text-sm text-left space-y-1",children:[e.jsxs("p",{className:"font-semibold flex items-center gap-2",children:[e.jsx(_,{className:"w-4 h-4 text-green-600"}),"Order confirmation ",(s==null?void 0:s.ok)===!1?"pending":"sent"]}),s.displayId&&e.jsxs("p",{className:"text-muted-foreground",children:["Order ID: ",e.jsx("span",{className:"font-mono text-foreground",children:s.displayId})]}),s.sentAt&&e.jsxs("p",{className:"text-muted-foreground",children:["Confirmation sent: ",new Date(s.sentAt).toLocaleString()]})]})}),e.jsx("p",{className:"text-muted-foreground mb-8",children:n("paymentSuccess.teamContact")}),e.jsxs("div",{className:"flex flex-col sm:flex-row gap-4 justify-center flex-wrap",children:[d.get("session_id")&&e.jsx(W,{stripeSessionId:d.get("session_id"),className:"flex flex-wrap gap-2 justify-center"}),x.length>0&&e.jsxs(k,{onClick:B,size:"lg",variant:"outline",children:[e.jsx(K,{className:"mr-2 h-4 w-4"}),n("paymentSuccess.downloadReceipt")]}),e.jsx(k,{onClick:()=>E("/"),size:"lg",className:"shadow-accent-glow",children:n("paymentSuccess.returnHome")}),e.jsx(k,{onClick:()=>E("/view-plans"),variant:"outline",size:"lg",children:n("paymentSuccess.viewMorePlans")})]})]})}),e.jsx(Q,{}),e.jsx(U,{})]})};export{ae as default};
//# sourceMappingURL=PaymentSuccess-0pxkUKZX.js.map
