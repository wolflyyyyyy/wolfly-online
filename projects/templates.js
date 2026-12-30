const names = {app:'应用',media:'自媒体',research:'科研',general:'其他',pending:'待分类'};
const flows = {
  app:{document:'产品方案 / PRD',tasks:['明确用户与问题','梳理核心流程','整理产品方案','确认执行计划'],questions:['这个应用最先帮谁？他们会在什么场景下用它？','如果只留一个功能，用户第一次打开应该能做成什么？','哪些功能可以往后放？先用什么结果判断方向可行？']},
  media:{document:'选题方案 / 脚本',tasks:['明确平台与受众','确定选题与素材','整理大纲与脚本','确认制作计划'],questions:['准备发在哪个平台？想讲给什么样的人听？','你最想讲哪一个角度？手上已经有哪些自己的素材？','希望看完的人记住什么？有没有需要进一步核实的内容？']},
  research:{document:'研究方案',tasks:['界定研究问题','整理相关资料','提出研究方法','确认验证计划'],questions:['你最想弄清楚什么问题？现有解释哪里不够？','可以先查看哪些资料或数据？比较对象和范围是什么？','哪一种观察或实验可以初步判断你的猜想是否成立？']},
  general:{document:'行动方案',tasks:['明确想要的结果','尝试一个最小步骤','整理阶段成果','确认后续行动'],questions:['这件事做出来以后，你希望看到什么结果？','有什么能很快做一次的小尝试？','做到哪一步值得继续，哪些条件可能会卡住你？']}
};
function makeProject(idea,id=uid(),checked=0){
  return {id,ideaId:idea.id,title:idea.title,type:idea.type,created:new Date().toISOString(),
    tasks:checked?flows[idea.type].tasks.map((title,i)=>({id:`${id}-${i}`,title,done:i<checked,stage:0})):[],draft:'',chat:[],stage:0,docs:{},events:[]};
}
