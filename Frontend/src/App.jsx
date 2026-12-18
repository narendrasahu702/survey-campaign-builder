import React, { useMemo, useRef, useState } from 'react'
import Lottie from 'lottie-react'
import {
  LayoutDashboard, FileText, Palette, Smartphone, Plus, Trash2, ChevronDown,
  Upload, Eye, Settings2, X, Check, ExternalLink, Sparkles, Menu
} from 'lucide-react'
import { initialSurvey, createQuestion } from './defaultConfig'

const clone = (v) => JSON.parse(JSON.stringify(v))
const updateAt = (list, id, patch) => list.map(item => item.id === id ? { ...item, ...patch } : item)
const unit = (v) => `${Number(v) || 0}px`

function Field({label, children, hint}) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <small>{hint}</small>}</label>
}
function TextInput({value,onChange,placeholder='',type='text'}) {
  return <input type={type} value={value ?? ''} placeholder={placeholder} onChange={e=>onChange(e.target.value)} />
}
function NumberInput({value,onChange,min=0,max=999}) {
  return <input type="number" min={min} max={max} value={value ?? 0} onChange={e=>onChange(Number(e.target.value))}/>
}
function ColorInput({value,onChange}) {
  return <div className="color-input"><input type="color" value={value || '#ffffff'} onChange={e=>onChange(e.target.value)}/><code>{value}</code></div>
}
function Toggle({checked,onChange}) {
  return <button type="button" className={`toggle ${checked?'on':''}`} onClick={()=>onChange(!checked)} aria-pressed={checked}><span/></button>
}
function Section({title,description,children,defaultOpen=true}) {
  const [open,setOpen] = useState(defaultOpen)
  return <section className="editor-section">
    <button className="section-heading" onClick={()=>setOpen(!open)}><span><b>{title}</b>{description && <small>{description}</small>}</span><ChevronDown size={17} className={open?'':'rotated'}/></button>
    {open && <div className="section-body">{children}</div>}
  </section>
}
function Segmented({value,options,onChange}) {
  return <div className="segmented">{options.map(o=><button key={o.value} className={value===o.value?'active':''} onClick={()=>onChange(o.value)}>{o.label}</button>)}</div>
}
function App() {
  const [survey,setSurvey] = useState(()=>clone(initialSurvey))
  const [tab,setTab] = useState('content')
  const [activeQuestion,setActiveQuestion] = useState(0)
  const [previewPage,setPreviewPage] = useState(0)
  const [selected,setSelected] = useState({})
  const [comments,setComments] = useState({})
  const [showPreview,setShowPreview] = useState(true)
  const [toast,setToast] = useState('')
  const fileRef = useRef(null)
  const lottieRef = useRef(null)
  const q = survey.questions[Math.min(activeQuestion, survey.questions.length-1)] || survey.questions[0]
  const style = survey.style
  const notify = (msg) => { setToast(msg); window.setTimeout(()=>setToast(''),2200) }
  const patchSurvey = (patch) => setSurvey(s=>({...s,...patch}))
  const patchStyle = (key,value) => setSurvey(s=>({...s,style:{...s.style,[key]:value}}))
  const patchNestedStyle = (group,key,value) => setSurvey(s=>({...s,style:{...s.style,[group]:{...s.style[group],[key]:value}}}))
  const patchQuestion = (id,patch) => setSurvey(s=>({...s,questions:updateAt(s.questions,id,patch)}))
  const addQuestion = () => {
    const id = Date.now()
    setSurvey(s=>({...s,questions:[...s.questions,{...createQuestion(id),title:`Question ${s.questions.length+1}`}],pageCount:s.questions.length+1}))
    setActiveQuestion(survey.questions.length)
  }
  const changeCount = (n) => {
    const count = Math.max(1,Math.min(20,n || 1))
    setSurvey(s=>{
      let questions=[...s.questions]
      while(questions.length<count) questions.push({...createQuestion(Date.now()+questions.length),title:`Question ${questions.length+1}`})
      questions=questions.slice(0,count)
      return {...s,pageCount:count,questions}
    })
    setActiveQuestion(a=>Math.min(a,count-1))
  }
  const addOption = (questionId) => {
    const target=survey.questions.find(x=>x.id===questionId)
    patchQuestion(questionId,{options:[...target.options,{id:`${questionId}-${Date.now()}`,label:`Option ${target.options.length+1}`}]})
  }
  const removeOption = (questionId,optionId) => {
    const target=survey.questions.find(x=>x.id===questionId)
    if(target.options.length<=2){notify('Kam se kam 2 options zaroori hain.');return}
    patchQuestion(questionId,{options:target.options.filter(o=>o.id!==optionId)})
  }
  const uploadMedia = (file) => {
    if(!file) return
    const allowed=['image/png','image/jpeg','image/gif','application/json']
    if(!allowed.includes(file.type) && !/\.(png|jpe?g|gif|json)$/i.test(file.name)){notify('PNG, JPG, JPEG, GIF ya Lottie JSON upload karein.');return}
    if(file.size>5*1024*1024){notify('File size 5MB se kam rakhein.');return}
    const reader=new FileReader()
    if(file.name.toLowerCase().endsWith('.json')) {
      reader.onload=()=>{
        try {
          const animationData=JSON.parse(reader.result)
          patchSurvey({thankYou:{...survey.thankYou,media:'lottie',animationData,mediaName:file.name}})
        } catch {
          notify('Valid Lottie JSON file select karein.')
        }
      }
      reader.readAsText(file)
    } else {
      reader.onload=()=>patchSurvey({thankYou:{...survey.thankYou,media:reader.result,animationData:null,mediaName:file.name}})
      reader.readAsDataURL(file)
    }
  }
  const currentQuestion=survey.questions[previewPage]
  const isThankYou=previewPage>=survey.questions.length
  const previewStyle = {
    background:style.background,
    borderTopLeftRadius:unit(style.radius.tl),borderTopRightRadius:unit(style.radius.tr),
    borderBottomLeftRadius:unit(style.radius.bl),borderBottomRightRadius:unit(style.radius.br)
  }
  const downloadConfig = () => {
    const blob=new Blob([JSON.stringify(survey,null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='survey-campaign.json';a.click();URL.revokeObjectURL(url)
    notify('Survey configuration downloaded.')
  }
  const resetPreview=()=>{setPreviewPage(0);setSelected({});setComments({})}
  const advancePreview=()=>{
    if(previewPage<survey.questions.length-1) setPreviewPage(p=>p+1)
    else if(survey.thankYouEnabled) setPreviewPage(survey.questions.length)
    else {notify('Survey preview completed.');resetPreview()}
  }
  const goBack=()=>setPreviewPage(p=>Math.max(0,p-1))
  const questionNumber=previewPage+1

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><div><b>Survey<span>Studio</span></b><small>CAMPAIGN BUILDER</small></div></div>
      <div className="topbar-right"><span className="saved"><i/> All changes saved locally</span><button className="btn btn-light" onClick={resetPreview}><Eye size={16}/> Reset preview</button><button className="btn btn-primary" onClick={downloadConfig}>Export config <ExternalLink size={15}/></button></div>
    </header>

    <main className={`workspace ${showPreview?'':'preview-hidden'}`}>
      <aside className="left-rail">
        <div className="rail-label">BUILDER</div>
        <button className={`rail-item ${tab==='content'?'selected':''}`} onClick={()=>setTab('content')}><FileText size={18}/>Content</button>
        <button className={`rail-item ${tab==='styling'?'selected':''}`} onClick={()=>setTab('styling')}><Palette size={18}/>Styling</button>
        <div className="rail-bottom"><div className="help-card"><div className="help-icon"><LayoutDashboard size={17}/></div><b>Build your survey</b><p>Customize the content and design, then test it in the live preview.</p></div></div>
      </aside>

      <section className="editor-pane">
        <div className="pane-top"><div><div className="eyebrow">{tab==='content'?'SURVEY CONTENT':'DESIGN SYSTEM'}</div><h1>{tab==='content'?'Content':'Styling'} editor</h1><p>{tab==='content'?'Create questions and configure the survey journey.':'Fine-tune every visual detail of your survey.'}</p></div><button className="icon-btn mobile-preview-toggle" onClick={()=>setShowPreview(v=>!v)}><Smartphone size={18}/></button></div>
        {tab==='content' ? <div className="editor-scroll">
          <Section title="Introduction page" description="Set the structure of your survey">
            <Field label="Number of survey pages" hint="Each survey page represents one question. Maximum 20 questions."><NumberInput value={survey.pageCount} min={1} max={20} onChange={changeCount}/></Field>
            <div className="question-tabs">{survey.questions.map((item,i)=><button key={item.id} className={activeQuestion===i?'active':''} onClick={()=>setActiveQuestion(i)}>Q{i+1}</button>)}<button className="add-tab" onClick={addQuestion}><Plus size={15}/></button></div>
          </Section>
          {q && <Section title={`Question ${activeQuestion+1}`} description="Edit title, answer options and behaviour">
            <Field label="Question title"><textarea rows="2" value={q.title} onChange={e=>patchQuestion(q.id,{title:e.target.value})}/></Field>
            <Field label="Question description"><textarea rows="2" value={q.subtitle} onChange={e=>patchQuestion(q.id,{subtitle:e.target.value})}/></Field>
            <Field label="Answer type"><Segmented value={q.questionType} options={[{value:'radio',label:'Single'},{value:'checkbox',label:'Multiple'}]} onChange={v=>patchQuestion(q.id,{questionType:v})}/></Field>
            <div className="field-label option-label">Answer options <span>Minimum 2</span></div>
            <div className="option-editor">{q.options.map((opt,i)=><div className="option-row" key={opt.id}><span className="option-index">{i+1}</span><input value={opt.label} onChange={e=>patchQuestion(q.id,{options:q.options.map(o=>o.id===opt.id?{...o,label:e.target.value}:o)})}/><button className="icon-btn danger" title="Delete option" onClick={()=>removeOption(q.id,opt.id)}><Trash2 size={15}/></button></div>)}</div>
            <button className="btn btn-outline add-option" onClick={()=>addOption(q.id)}><Plus size={15}/> Add option</button>
            <div className="inline-setting"><div><b>Additional comments</b><small>Let respondents leave an optional comment.</small></div><Toggle checked={q.comments} onChange={v=>patchQuestion(q.id,{comments:v})}/></div>
            <Section title="Conditional logic" description="Mock redirect rules" defaultOpen={false}>
              <p className="muted-copy">Select an answer and choose which question should follow. This is a front-end demonstration.</p>
              {(q.logic||[]).map((rule,i)=><div className="logic-row" key={i}><select value={rule.optionId} onChange={e=>patchQuestion(q.id,{logic:q.logic.map((r,j)=>j===i?{...r,optionId:e.target.value}:r)})}>{q.options.map(o=><option value={o.id} key={o.id}>{o.label}</option>)}</select><span>go to</span><select value={rule.target} onChange={e=>patchQuestion(q.id,{logic:q.logic.map((r,j)=>j===i?{...r,target:Number(e.target.value)}:r)})}>{survey.questions.map((x,j)=><option value={j} key={x.id}>Question {j+1}</option>)}</select><button className="icon-btn danger" onClick={()=>patchQuestion(q.id,{logic:q.logic.filter((_,j)=>j!==i)})}><Trash2 size={14}/></button></div>)}
              <button className="btn btn-outline" onClick={()=>patchQuestion(q.id,{logic:[...(q.logic||[]),{optionId:q.options[0].id,target:Math.min(activeQuestion+1,survey.questions.length-1)}]})}><Plus size={14}/> Add condition</button>
            </Section>
            <Field label="Submit button text"><TextInput value={survey.submitText} onChange={v=>patchSurvey({submitText:v})} placeholder="Continue"/></Field>
            {survey.questions.length>1 && <button className="text-danger" onClick={()=>{if(survey.questions.length<=1)return;setSurvey(s=>({...s,questions:s.questions.filter(x=>x.id!==q.id),pageCount:s.questions.length-1}));setActiveQuestion(Math.max(0,activeQuestion-1));}}> <Trash2 size={14}/> Delete this question</button>}
          </Section>}
          <Section title="Thank you page" description="Shown after the last survey question">
            <div className="inline-setting"><div><b>Enable thank you page</b><small>Show a completion screen after submission.</small></div><Toggle checked={survey.thankYouEnabled} onChange={v=>patchSurvey({thankYouEnabled:v})}/></div>
            {survey.thankYouEnabled && <>
              <Field label="Upload media" hint="PNG, JPG, JPEG, GIF or Lottie JSON · Max 5MB">
                <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,.gif,.json,image/png,image/jpeg,image/gif,application/json" onChange={e=>uploadMedia(e.target.files?.[0])}/>
                {survey.thankYou.media && <small className="success-text">Uploaded: {survey.thankYou.mediaName || 'media file'}</small>}
              </Field>
              <Field label="Thank you title"><TextInput value={survey.thankYou.title} onChange={v=>patchSurvey({thankYou:{...survey.thankYou,title:v}})}/></Field>
              <Field label="Thank you description"><textarea rows="2" value={survey.thankYou.subtitle} onChange={e=>patchSurvey({thankYou:{...survey.thankYou,subtitle:e.target.value}})}/></Field>
              <Field label="CTA button text"><TextInput value={survey.thankYou.buttonText} onChange={v=>patchSurvey({thankYou:{...survey.thankYou,buttonText:v}})}/></Field>
              <Field label="Redirect URL"><TextInput value={survey.thankYou.redirectUrl} onChange={v=>patchSurvey({thankYou:{...survey.thankYou,redirectUrl:v}})} placeholder="https://example.com"/></Field>
            </>}
          </Section>
        </div> : <StylingEditor style={style} patchStyle={patchStyle} patchNestedStyle={patchNestedStyle}/>}
      </section>

      {showPreview && <aside className="preview-pane">
        <div className="preview-header"><div><div className="eyebrow">LIVE CANVAS</div><h2>Mobile preview</h2><p>Changes appear instantly</p></div><span className="live-pill"><i/> LIVE</span></div>
        <div className="device-wrap"><div className="device">
          <div className="device-notch"><span/></div>
          <div className="device-status"><span>9:41</span><span>●●● ▰</span></div>
          <div className="survey-screen" style={previewStyle}>
            {style.cross.enabled && <button className="preview-cross" style={{color:style.cross.color,marginTop:unit(style.cross.marginTop),marginRight:unit(style.cross.marginRight)}} onClick={()=>notify('Preview closed (demo).')} aria-label="Close survey"><X size={style.cross.size}/></button>}
            {!isThankYou && currentQuestion ? <>
              <div className="progress-track"><div style={{width:`${((previewPage+1)/survey.questions.length)*100}%`}}/></div>
              <div className="question-count">QUESTION {questionNumber} OF {survey.questions.length}</div>
              <h3 style={{color:style.title.color,fontFamily:style.title.fontFamily,fontSize:unit(style.title.fontSize),fontWeight:style.title.fontWeight,fontStyle:style.title.italic?'italic':'normal',textDecoration:`${style.title.underline?'underline':'none'}`,textAlign:style.title.align,margin:`${unit(style.title.marginTop)} ${unit(style.title.marginRight)} ${unit(style.title.marginBottom)} ${unit(style.title.marginLeft)}`}}>{currentQuestion.title}</h3>
              <p className="preview-subtitle" style={{color:style.subtitle.color,fontFamily:style.subtitle.fontFamily,fontSize:unit(style.subtitle.fontSize),fontWeight:style.subtitle.fontWeight,textAlign:style.subtitle.align,margin:`${unit(style.subtitle.marginTop)} ${unit(style.subtitle.marginRight)} ${unit(style.subtitle.marginBottom)} ${unit(style.subtitle.marginLeft)}`}}>{currentQuestion.subtitle}</p>
              <div className="preview-options" style={{gap:unit(style.optionSpacing)}}>
                {currentQuestion.options.map((opt,i)=>{
                  const active=(selected[currentQuestion.id]||[]).includes(opt.id)
                  const appearance=active?style.selected:style.unselected
                  const check=currentQuestion.questionType==='checkbox'||style.optionLayout==='checkbox'
                  return <button key={opt.id} className={`preview-option ${style.optionLayout==='filled'?'filled':''} ${style.optionLayout==='alternative'?'alternative':''}`} style={{minHeight:unit(style.optionHeight),borderRadius:unit(style.optionRadius),border:`${appearance.borderWidth}px solid ${appearance.borderColor}`,background:appearance.backgroundColor,color:appearance.textColor,fontSize:unit(appearance.fontSize),fontWeight:appearance.fontWeight,textAlign:appearance.align}} onClick={()=>setSelected(s=>({...s,[currentQuestion.id]:check?(active?(s[currentQuestion.id]||[]).filter(x=>x!==opt.id):[...(s[currentQuestion.id]||[]),opt.id]):[opt.id]}))}>
                    <span className={check?'fake-check':'fake-radio'}>{active&&<Check size={11}/>}</span>{opt.label}
                  </button>
                })}
              </div>
              {currentQuestion.comments && <textarea className="preview-comment" placeholder="Additional comments..." value={comments[currentQuestion.id]||''} onChange={e=>setComments(s=>({...s,[currentQuestion.id]:e.target.value}))} style={{border:`${style.comment.borderWidth}px solid ${style.comment.borderColor}`,background:style.comment.backgroundColor,color:style.comment.textColor,fontSize:unit(style.comment.fontSize)}}/>}
              <div className="preview-nav">{previewPage>0&&<button className="back-link" onClick={goBack}>Back</button>}<button className="preview-cta" style={{width:style.button.fullWidth?'100%':unit(style.button.width),height:unit(style.button.height),border:`${style.button.borderWidth}px solid ${style.button.borderColor}`,borderRadius:`${style.button.radius.tl}px ${style.button.radius.tr}px ${style.button.radius.br}px ${style.button.radius.bl}px`,background:style.button.backgroundColor,color:style.button.textColor,fontSize:unit(style.button.fontSize),fontWeight:style.button.fontWeight,margin:`${unit(style.button.marginTop)} ${unit(style.button.marginRight)} ${unit(style.button.marginBottom)} ${unit(style.button.marginLeft)}`}} onClick={advancePreview}>{previewPage===survey.questions.length-1?'Submit':survey.submitText}</button></div>
            </> : <div className="thank-preview">
               {survey.thankYou.media === 'lottie' && survey.thankYou.animationData ? <Lottie animationData={survey.thankYou.animationData} lottieRef={lottieRef} loop style={{width:style.thankImage.width,height:style.thankImage.height}}/> : survey.thankYou.media && survey.thankYou.media !== 'lottie' ? <img src={survey.thankYou.media} alt="Thank you media" style={{width:style.thankImage.width,height:style.thankImage.height,objectFit:'contain',margin:`${unit(style.thankImage.marginTop)} auto ${unit(style.thankImage.marginBottom)}`}}/> : null}
              <h3 style={{color:style.thankTitle.color,fontSize:unit(style.thankTitle.fontSize),fontWeight:style.thankTitle.fontWeight,textAlign:style.thankTitle.align}}>{survey.thankYou.title}</h3>
              <p style={{color:style.thankSubtitle.color,fontSize:unit(style.thankSubtitle.fontSize),textAlign:style.thankSubtitle.align}}>{survey.thankYou.subtitle}</p>
              <button className="preview-cta" style={{width:style.thankButton.fullWidth?'100%':unit(style.thankButton.width),height:unit(style.thankButton.height),background:style.thankButton.backgroundColor,color:style.thankButton.textColor,border:`${style.thankButton.borderWidth}px solid ${style.thankButton.borderColor}`,borderRadius:unit(style.thankButton.radius.tl),fontSize:unit(style.thankButton.fontSize),marginTop:unit(style.thankButton.marginTop)}} onClick={()=>{if(survey.thankYou.redirectUrl)window.open(survey.thankYou.redirectUrl,'_blank','noopener,noreferrer')}}>{survey.thankYou.buttonText}</button>
              <button className="back-link restart-link" onClick={resetPreview}>Restart preview</button>
            </div>}
          </div>
          <div className="device-home"/>
        </div></div>
        <div className="preview-footer"><button onClick={goBack} disabled={previewPage===0}><ChevronDown size={14} className="left-chevron"/> Previous</button><span>{isThankYou?'Thank you screen':`Page ${previewPage+1} / ${survey.questions.length}`}</span><button onClick={isThankYou?resetPreview:advancePreview}>{isThankYou?'Restart':'Next'} <ChevronDown size={14} className="right-chevron"/></button></div>
      </aside>}
    </main>
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}

function StylingEditor({style,patchStyle,patchNestedStyle}) {
  const nested=(group,key,value)=>patchNestedStyle(group,key,value)
  const radiusFields=[['tl','Top left'],['tr','Top right'],['bl','Bottom left'],['br','Bottom right']]
  const margins=(group,keys=['marginTop','marginBottom','marginLeft','marginRight'])=><div className="grid-two">{keys.map(k=><Field key={k} label={k.replace('margin','').replace(/^./,x=>x.toUpperCase())}><NumberInput value={style[group][k]} onChange={v=>nested(group,k,v)}/></Field>)}</div>
  const textStyle=(group,withMargin=false)=><>
    <div className="grid-two">
      <Field label="Text color"><ColorInput value={style[group].color} onChange={v=>nested(group,'color',v)}/></Field>
      <Field label="Font size (px)"><NumberInput value={style[group].fontSize} onChange={v=>nested(group,'fontSize',v)}/></Field>
      <Field label="Font family"><select value={style[group].fontFamily||'Inter, Arial, sans-serif'} onChange={e=>nested(group,'fontFamily',e.target.value)}><option>Inter, Arial, sans-serif</option><option>Arial, sans-serif</option><option>Georgia, serif</option><option>Verdana, sans-serif</option><option>Tahoma, sans-serif</option></select></Field>
      <Field label="Font weight"><select value={style[group].fontWeight} onChange={e=>nested(group,'fontWeight',Number(e.target.value))}><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semi bold</option><option value="700">Bold</option><option value="800">Extra bold</option></select></Field>
    </div>
    {group==='title' && <div className="inline-setting"><div><b>Italic</b></div><Toggle checked={style.title.italic} onChange={v=>nested('title','italic',v)}/><div><b>Underline</b></div><Toggle checked={style.title.underline} onChange={v=>nested('title','underline',v)}/></div>}
    <Field label="Alignment"><Segmented value={style[group].align} options={[{value:'left',label:'Left'},{value:'center',label:'Center'},{value:'right',label:'Right'}]} onChange={v=>nested(group,'align',v)}/></Field>
    {withMargin&&margins(group)}
  </>
  const optionStyle=(group)=><>
    <div className="grid-two">
      <Field label="Border color"><ColorInput value={style[group].borderColor} onChange={v=>nested(group,'borderColor',v)}/></Field>
      <Field label="Text color"><ColorInput value={style[group].textColor} onChange={v=>nested(group,'textColor',v)}/></Field>
      <Field label="Background color"><ColorInput value={style[group].backgroundColor} onChange={v=>nested(group,'backgroundColor',v)}/></Field>
      <Field label="Border width"><NumberInput value={style[group].borderWidth} onChange={v=>nested(group,'borderWidth',v)}/></Field>
      <Field label="Font size"><NumberInput value={style[group].fontSize} onChange={v=>nested(group,'fontSize',v)}/></Field>
      <Field label="Font weight"><select value={style[group].fontWeight} onChange={e=>nested(group,'fontWeight',Number(e.target.value))}><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semi bold</option><option value="700">Bold</option></select></Field>
    </div>
    <Field label="Text alignment"><Segmented value={style[group].align} options={[{value:'left',label:'Left'},{value:'center',label:'Center'},{value:'right',label:'Right'}]} onChange={v=>nested(group,'align',v)}/></Field>
  </>
  const buttonStyle=(group)=><>
    <div className="inline-setting"><div><b>Occupy full width</b><small>Stretch button to the container width.</small></div><Toggle checked={style[group].fullWidth} onChange={v=>nested(group,'fullWidth',v)}/></div>
    <div className="grid-two">
      <Field label="Background"><ColorInput value={style[group].backgroundColor} onChange={v=>nested(group,'backgroundColor',v)}/></Field>
      <Field label="Text color"><ColorInput value={style[group].textColor} onChange={v=>nested(group,'textColor',v)}/></Field>
      <Field label="Border color"><ColorInput value={style[group].borderColor} onChange={v=>nested(group,'borderColor',v)}/></Field>
      <Field label="Font size"><NumberInput value={style[group].fontSize} onChange={v=>nested(group,'fontSize',v)}/></Field>
      <Field label="Height"><NumberInput value={style[group].height} onChange={v=>nested(group,'height',v)}/></Field>
      <Field label="Width"><NumberInput value={style[group].width} onChange={v=>nested(group,'width',v)}/></Field>
      <Field label="Border width"><NumberInput value={style[group].borderWidth} onChange={v=>nested(group,'borderWidth',v)}/></Field>
      <Field label="Corner radius"><NumberInput value={style[group].radius.tl} onChange={v=>nested(group,'radius',{tl:v,tr:v,bl:v,br:v})}/></Field>
    </div>
    <Field label="Alignment"><Segmented value={style[group].align||'center'} options={[{value:'left',label:'Left'},{value:'center',label:'Center'},{value:'right',label:'Right'}]} onChange={v=>nested(group,'align',v)}/></Field>
    {group==='button'&&margins(group)}
  </>
  return <div className="editor-scroll styling-scroll">
    <Section title="Appearance" description="Background, corners and overlay">
      <Field label="Background color"><ColorInput value={style.background} onChange={v=>patchStyle('background',v)}/></Field>
      <div className="field-label">Corner radius</div><div className="grid-two">{radiusFields.map(([k,label])=><Field label={label} key={k}><NumberInput value={style.radius[k]} onChange={v=>patchStyle('radius',{...style.radius,[k]:v})}/></Field>)}</div>
      <div className="grid-two"><Field label="Display delay (seconds)"><NumberInput value={style.delay} onChange={v=>patchStyle('delay',v)}/></Field><Field label="Backdrop opacity (%)"><NumberInput value={style.backdropOpacity} max={100} onChange={v=>patchStyle('backdropOpacity',Math.min(100,v))}/></Field></div>
      <Field label="Backdrop color"><ColorInput value={style.backdrop} onChange={v=>patchStyle('backdrop',v)}/></Field>
    </Section>
    <Section title="Question title" description="Typography and spacing">{textStyle('title',true)}</Section>
    <Section title="Question subtitle" description="Typography and spacing">{textStyle('subtitle',true)}</Section>
    <Section title="Option list style" description="Choose how answers are displayed">
      <Field label="Option layout"><Segmented value={style.optionLayout} options={[{value:'radio',label:'Radio'},{value:'checkbox',label:'Checkbox'},{value:'filled',label:'Filled'},{value:'alternative',label:'Alternative'}]} onChange={v=>patchStyle('optionLayout',v)}/></Field>
      <div className="grid-two"><Field label="Option height"><NumberInput value={style.optionHeight} onChange={v=>patchStyle('optionHeight',v)}/></Field><Field label="Option spacing"><NumberInput value={style.optionSpacing} onChange={v=>patchStyle('optionSpacing',v)}/></Field><Field label="Bullet spacing"><NumberInput value={style.bulletSpacing} onChange={v=>patchStyle('bulletSpacing',v)}/></Field><Field label="Corner radius"><NumberInput value={style.optionRadius} onChange={v=>patchStyle('optionRadius',v)}/></Field></div>
    </Section>
    <Section title="Selected option" description="Appearance of the chosen answer">{optionStyle('selected')}</Section>
    <Section title="Unselected option" description="Appearance of other answers">{optionStyle('unselected')}</Section>
    <Section title="Additional comment" description="Comment field appearance">
      <div className="grid-two"><Field label="Border color"><ColorInput value={style.comment.borderColor} onChange={v=>nested('comment','borderColor',v)}/></Field><Field label="Text color"><ColorInput value={style.comment.textColor} onChange={v=>nested('comment','textColor',v)}/></Field><Field label="Background"><ColorInput value={style.comment.backgroundColor} onChange={v=>nested('comment','backgroundColor',v)}/></Field><Field label="Border width"><NumberInput value={style.comment.borderWidth} onChange={v=>nested('comment','borderWidth',v)}/></Field><Field label="Font size"><NumberInput value={style.comment.fontSize} onChange={v=>nested('comment','fontSize',v)}/></Field></div>
    </Section>
    <Section title="CTA button" description="Submit and continue button">{buttonStyle('button')}</Section>
    <Section title="Cross button" description="Close icon appearance">
      <div className="inline-setting"><div><b>Enable cross button</b></div><Toggle checked={style.cross.enabled} onChange={v=>nested('cross','enabled',v)}/></div>
      <Field label="Predefined style"><select value={style.cross.style} onChange={e=>nested('cross','style',e.target.value)}><option value="simple">Simple X</option><option value="circle">Circle</option><option value="filled">Filled</option></select></Field>
      <div className="grid-two"><Field label="Cross color"><ColorInput value={style.cross.color} onChange={v=>nested('cross','color',v)}/></Field><Field label="Fill color"><ColorInput value={style.cross.fillColor==='transparent'?'#ffffff':style.cross.fillColor} onChange={v=>nested('cross','fillColor',v)}/></Field><Field label="Stroke color"><ColorInput value={style.cross.strokeColor} onChange={v=>nested('cross','strokeColor',v)}/></Field><Field label="Size"><NumberInput value={style.cross.size} onChange={v=>nested('cross','size',v)}/></Field></div>
      <p className="muted-copy">Custom icon upload is not wired in this starter; the close icon can be enabled and styled here.</p>
    </Section>
    <Section title="Thank you page title" description="Completion heading">
      <div className="grid-two"><Field label="Color"><ColorInput value={style.thankTitle.color} onChange={v=>nested('thankTitle','color',v)}/></Field><Field label="Font size"><NumberInput value={style.thankTitle.fontSize} onChange={v=>nested('thankTitle','fontSize',v)}/></Field></div>
      <Field label="Font weight"><select value={style.thankTitle.fontWeight} onChange={e=>nested('thankTitle','fontWeight',Number(e.target.value))}><option value="400">Regular</option><option value="600">Semi bold</option><option value="700">Bold</option></select></Field>
      <Field label="Alignment"><Segmented value={style.thankTitle.align} options={[{value:'left',label:'Left'},{value:'center',label:'Center'},{value:'right',label:'Right'}]} onChange={v=>nested('thankTitle','align',v)}/></Field>
    </Section>
    <Section title="Thank you page subtitle" description="Completion description">
      <div className="grid-two"><Field label="Color"><ColorInput value={style.thankSubtitle.color} onChange={v=>nested('thankSubtitle','color',v)}/></Field><Field label="Font size"><NumberInput value={style.thankSubtitle.fontSize} onChange={v=>nested('thankSubtitle','fontSize',v)}/></Field></div>
      <Field label="Alignment"><Segmented value={style.thankSubtitle.align} options={[{value:'left',label:'Left'},{value:'center',label:'Center'},{value:'right',label:'Right'}]} onChange={v=>nested('thankSubtitle','align',v)}/></Field>
    </Section>
    <Section title="Thank you image" description="Media dimensions">
      <div className="grid-two"><Field label="Width"><NumberInput value={style.thankImage.width} onChange={v=>nested('thankImage','width',v)}/></Field><Field label="Height"><NumberInput value={style.thankImage.height} onChange={v=>nested('thankImage','height',v)}/></Field></div>
    </Section>
    <Section title="Thank you button" description="Completion CTA">{buttonStyle('thankButton')}</Section>
  </div>
}
export default App
