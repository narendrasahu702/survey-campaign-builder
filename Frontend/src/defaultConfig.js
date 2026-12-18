export const createQuestion = (id = Date.now()) => ({
  id, title: `Question ${id === 1 ? 1 : ''}`.trim(),
  subtitle: 'Please select the option that best describes your experience.',
  options: [
    { id: `${id}-a`, label: 'Excellent' },
    { id: `${id}-b`, label: 'Good' },
    { id: `${id}-c`, label: 'Average' }
  ],
  comments: false,
  questionType: 'radio',
  logic: []
})

export const initialSurvey = {
  pageCount: 2,
  questions: [
    { id: 1, title: 'How satisfied are you with our service?', subtitle: 'Your feedback helps us improve.', options: [{id:'1-a',label:'Very satisfied'},{id:'1-b',label:'Satisfied'},{id:'1-c',label:'Not satisfied'}], comments: true, questionType: 'radio', logic: [] },
    { id: 2, title: 'Would you recommend us to a friend?', subtitle: 'Choose one answer.', options: [{id:'2-a',label:'Yes'},{id:'2-b',label:'No'}], comments: false, questionType: 'radio', logic: [] }
  ],
  submitText: 'Continue',
  thankYouEnabled: true,
  thankYou: { title: 'Thank you!', subtitle: 'Your response has been submitted successfully.', buttonText: 'Visit website', redirectUrl: 'https://example.com', media: '' },
  style: {
    background: '#ffffff', backdrop: '#111827', backdropOpacity: 45, delay: 0,
    radius: { tl: 22, tr: 22, bl: 22, br: 22 },
    title: { color:'#172033', fontFamily:'Inter, Arial, sans-serif', fontSize:22, fontWeight:700, bold:true, italic:false, underline:false, align:'left', marginTop:0, marginBottom:12, marginLeft:0, marginRight:0 },
    subtitle: { color:'#667085', fontFamily:'Inter, Arial, sans-serif', fontSize:14, fontWeight:400, align:'left', marginTop:0, marginBottom:22, marginLeft:0, marginRight:0 },
    optionLayout:'radio', optionHeight:48, bulletSpacing:10, optionSpacing:10, optionRadius:12,
    selected:{borderColor:'#635bff',textColor:'#4238ca',backgroundColor:'#eeedff',borderWidth:1,fontSize:14,fontWeight:600,align:'left'},
    unselected:{borderColor:'#e4e7ec',textColor:'#344054',backgroundColor:'#ffffff',borderWidth:1,fontSize:14,fontWeight:500,align:'left'},
    comment:{borderColor:'#d0d5dd',textColor:'#344054',backgroundColor:'#ffffff',borderWidth:1,fontSize:14},
    button:{fullWidth:true,borderColor:'#635bff',textColor:'#ffffff',backgroundColor:'#635bff',fontSize:15,fontWeight:600,height:48,width:180,borderWidth:1,radius:{tl:12,tr:12,bl:12,br:12},align:'center',marginTop:20,marginBottom:0,marginLeft:0,marginRight:0},
    cross:{enabled:true,style:'simple',color:'#667085',fillColor:'transparent',strokeColor:'#667085',size:30,marginTop:0,marginRight:0},
    thankTitle:{color:'#172033',fontSize:24,fontWeight:700,align:'center'},
    thankSubtitle:{color:'#667085',fontSize:14,align:'center'},
    thankImage:{width:110,height:110,marginTop:0,marginBottom:16},
    thankButton:{fullWidth:true,borderColor:'#635bff',textColor:'#ffffff',backgroundColor:'#635bff',fontSize:14,height:46,width:180,borderWidth:1,radius:{tl:12,tr:12,bl:12,br:12},align:'center',marginTop:20}
  }
}
