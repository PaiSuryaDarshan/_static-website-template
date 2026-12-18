// Approved lesson content. Keep the track and step order when editing.
const TR=[{b:"MLOps example",c:"Teaching a plant manager about data drift",scene:"A plant manager at a pharmaceutical plant. He trusts his sensors and is new to machine learning. His plant now uses a model to flag bad batches. Over three levels he goes from feeling the problem, to measuring drift with one number, to running an automatic drift check.",q:"How do we know when our model can no longer be trusted?"},{b:"Optimisation example",c:"Teaching a learner gradient descent",scene:"Athena, learning optimisation out of interest. She has played the hidden-curve game. Over three levels she goes from feeling the slope, to the update rule, to writing the loop herself.",q:"How does a computer find the lowest point of a function it cannot see?"}];
const FM=[
{n:"Why?",s:"Give a reason",t:"Show people why they should care. Do this before you give any facts.",h:[
{m:"R",n:"Connect",t:"Start with a question or a small activity. People use their own experience.",e:["Ask the plant manager: “Have you ever trusted a sensor, and later found it was wrong?” Let him tell his story.","Play a game. “I have a hidden curve. Give me an x, and I tell you the height. Find the lowest point in 5 guesses.”"]},
{m:"L",n:"Attend",t:"Talk about what just happened. Find the main point together.",e:["Ask: “Why did nobody see the problem?” Main point: the sensor still gave numbers, so it looked fine. A model can fail in the same way.","Ask: “How did you choose your next guess?” Main point: good guesses use what the last guess told you."]}]},
{n:"What?",s:"Give the idea",t:"Teach the idea. First a picture, then the facts.",h:[
{m:"R",n:"Imagine",t:"Show the idea as a picture. Do not give the full definition yet.",e:["Draw two humps on one line. The old batches are around 70°C. The new batches are around 74°C. Ask: “What changed?”","Draw a U-shaped curve with a dot on the left side. Ask: “Which way should the dot move to go down?”"]},
{m:"L",n:"Inform",t:"Now give the name, the definition and the facts.",e:["“This is called data drift. The live data is now different from the training data. The model still gives answers, but we can trust them less.”","“This is called gradient descent. The derivative gives the slope. We move against the slope.” $$x_{\\text{new}} = x_{\\text{old}} - \\alpha f'(x_{\\text{old}})$$ Here, \\(\\alpha\\) is the step size."]}]},
{n:"How?",s:"Let them do it",t:"People use the idea. First your task, then their own version.",h:[
{m:"L",n:"Practice",t:"Give a clear task with a known answer. People follow your steps.",e:["“The training average is 70°C. This week it is 74°C. Our limit is a 3°C change. Do we send an alert?” Answer: yes, because 4 is more than 3.","Give this function: $$f(x) = (x - 3)^2$$ “Start at \\(x = 0\\), with step size 0.1. Do one step.” Answer: the slope is \\(-6\\), so the new x is 0.6."]},
{m:"R",n:"Extend",t:"People change the task and make it their own.",e:["“Choose one sensor from your own factory. What limit would you set for it? Why?”","“Choose your own start point and step size. First guess what will happen. Then try it.”"]}]},
{n:"What if?",s:"Use it in real life",t:"People test the idea, then take it into their own world.",h:[
{m:"L",n:"Refine",t:"Check the work. Find problems and make it better.",e:["“We had 5 alerts, but 4 of those batches were fine. Is our limit too strict? What should we change?”","“What if the step size is 1? Start at \\(x = 0\\).” It jumps to 6, then back to 0, again and again. Ask: “How can we fix it?”"]},
{m:"R",n:"Perform",t:"People use the idea for real and share what they learned.",e:["The manager uses the alert on one production line for a month. Then he shows his team what happened.","The learner picks a curve, finds its lowest point, and teaches the method back to you."]}]}];
const LV=[{n:"Feel it",t:"Experience and pictures."},{n:"Say it",t:"The exact words and the maths."},{n:"Use it",t:"Put it to work in a real setting."}];
const D=[null,[
[["Look back at the idea, now with numbers.",["Show last month's alert log. Ask: “Which of these alerts were real? How would you know?”","Ask Athena: “In the game you used the slope. Can we write the slope as a number?”"]],["Find why a number helps.",["Main point: we need one number that says how different two groups of data are.","Main point: the derivative is that number. Its sign tells you the way down."]]],
[["See the maths as a picture first.",["Draw the two humps again. Shade where they do not overlap. Ask: “A bigger shaded area means what?”","Draw the tangent line at the dot. Ask: “Steep line: big step or small step?”"]],["Give the formula and the rule.",["Name it: the Population Stability Index. $$\\text{PSI}=\\sum_i (a_i-e_i)\\ln\\frac{a_i}{e_i}$$ Here \\(e_i\\) and \\(a_i\\) are the training and live shares in bin \\(i\\). Rule of thumb: above 0.2 means real drift.","Name it: the update rule $$x_{k+1}=x_k-\\alpha\\,f'(x_k)$$ and the stop rule: stop when \\(|f'(x_k)|\\) is very small."]]],
[["Work the formula with known numbers.",["Three bins. Training shares 0.5, 0.3, 0.2. Live shares 0.3, 0.4, 0.3. “Work out the PSI.” Answer: about 0.17. Watch it, but no alert yet.","$$f(x)=x^2-4x,\\quad \\alpha=0.25$$ “Start at \\(x=0\\). Do two steps.” Answer: \\(f'(x)=2x-4\\), so \\(x_1=1\\), then \\(x_2=1.5\\)."]],["Change the numbers and predict.",["“Pick a second sensor. Choose the bins yourself. Does the PSI agree with what your operators feel?”","“Try \\(\\alpha=0.5\\) and \\(\\alpha=0.9\\) on the same function. Predict first. Which is faster? Which one jumps?”"]]],
[["Find where the formula breaks.",["“What if a live bin is empty, so \\(a_i=0\\)?” The log breaks. Ask: how do we fix it? Answer: add a very small number to every bin.","“What if \\(f(x)=x^4\\)?” Near 0 the slope is tiny, so the steps get very slow. Ask: is our stop rule still good?"]],["Explain the maths to someone else.",["The manager explains PSI to a shift lead, using last week's real data.","Athena writes the update rule from memory and explains every symbol to you."]]]],
[
[["Why a computer must do it.",["Ask: “Who checks the PSI at 3 a.m.?” Nobody. So a computer must do it.","Ask: “Would you do 1,000 steps by hand?” No. So we write a loop."]],["Agree what the tool must do.",["Main point: monitoring is a small program. It runs on a schedule and raises an alert.","Main point: the update rule is already an algorithm. The code only repeats it."]]],
[["Sketch the tool before the code.",["Draw four boxes: data → compute PSI → compare with 0.2 → alert. Ask: “What goes into each box?”","Draw a loop: compute slope → take a step → check the stop rule → back to the start."]],["Show the real code or design.",["A daily job: load yesterday's data, compute PSI for each feature, save it, and send an alert if any value is above 0.2.","The core loop is three lines: while the slope is not tiny, set x to x minus alpha times the slope. Return x."]]],
[["Run the tool on known data.",["Run the job on last month's data. Check: does it alert on the same day the operators saw the problem?","Run the loop on \\(f(x)=(x-3)^2\\) from \\(x=0\\) with \\(\\alpha=0.1\\). Count the steps until it stops."]],["Make the tool your own.",["Add a second check: model accuracy on labelled batches. Alert only when both look bad.","Change the code for two variables. Use the gradient \\(\\nabla f\\) instead of \\(f'\\)."]]],
[["Fix the tool's weak points.",["Too many alerts at night? Add a rule: alert only after 3 days above the limit.","The loop never stops when \\(\\alpha\\) is too big. Add a maximum number of steps."]],["Use the tool for real.",["The job goes live on one line. After a month, the manager reviews every alert with his team.","Athena uses her loop on a curve she chooses, then shows you the output and explains it."]]]]];
const DESC={fourmat:"Clockwise through the four quadrants, in the fixed 8-step order.",spiral:"Ring by ring: all four quadrants at each depth, then one level deeper.",dive:"Quadrant by quadrant: each quadrant all the way to the core, then back out to the next.",warm:"Warm up first: the outer ring all the way round, then each quadrant dives through the deeper rings."};

const wheelHalf = ({m,n,t,e}) => ({mode:m,name:n,text:t,examples:e});
const WHEEL_LESSON = {
  tracks:TR.map((track,i)=>({button:track.b,context:track.c,scene:track.scene,question:track.q,
    sceneButton:i?"Scene: Athena":"Scene: plant manager"})),
  quarters:FM.map(({n,s,t,h})=>({name:n,short:s,text:t,halves:h.map(wheelHalf)})),
};
const WHEEL_STEPS=['Connect','Attend','Imagine','Inform','Practice','Extend','Refine','Perform'];
const WHEEL_INTRO='Begin with “Why?” and go clockwise.';

Lab.wheel.fourmat = (target,{lesson=WHEEL_LESSON,...options} = {}) => Lab.wheel(target,{
  name:'4MAT',rings:[{name:'4MAT',sectors:lesson.quarters}],tracks:lesson.tracks,
  path:'clockwise',split:true,steps:WHEEL_STEPS,description:DESC.fourmat,intro:WHEEL_INTRO,...options,
});

function deepWheel(target,path,{levels,lesson=WHEEL_LESSON,centre,...options} = {}){
  const rings=levels || LV.map(({n,t},ri)=>({name:n,text:t,sectors:lesson.quarters.map((quarter,si)=>({
    ...quarter,short:n,text:quarter.text+' At this level: '+t.toLowerCase(),
    halves:ri===0||lesson!==WHEEL_LESSON?quarter.halves:quarter.halves.map((half,hi)=>({
      ...half,text:D[ri][si][hi][0],examples:D[ri][si][hi][1],
    })),
  }))}));
  return Lab.wheel(target,{
    name:'Deep understanding circle',rings,tracks:lesson.tracks,path,split:true,description:DESC[path],
    centre:centre===undefined?{title:'The question',text:track=>'By the time you reach here, you can answer: '+(track?.question || '')}:centre,
    ...options,
  });
}
Lab.wheel.deepSpiral = (target,options) => deepWheel(target,'spiral',options);
Lab.wheel.deepDive = (target,options) => deepWheel(target,'dive',options);
Lab.wheel.warmUpDeepDive = (target,options) => deepWheel(target,'warm',options);
Object.assign(Lab.presets,{fourmat:Lab.wheel.fourmat,deepSpiral:Lab.wheel.deepSpiral,
  deepDive:Lab.wheel.deepDive,warmUpDeepDive:Lab.wheel.warmUpDeepDive});
