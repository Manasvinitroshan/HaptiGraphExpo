Ahmetovic et al. (2019) — AudioFunctions.web: Multimodal Exploration of Mathematical Function Graphs
Ahmetovic et al. introduced AudioFunctions.web, a web-based system that enables blind and visually impaired users to explore mathematical function graphs using sonification, speech synthesis, and multiple input modalities. The system maps function values to audio frequency, distance from the curve to sound intensity, and horizontal position to stereo channels. Verbal cues identify important mathematical landmarks.
The authors evaluated the system with 12 blind participants and one participant with low vision, finding positive usability ratings for touchscreen, keyboard, and touchpad/mouse interaction. Touchscreen achieved the highest mean System Usability Scale score. Their findings also highlighted the importance of users' mathematical knowledge and interaction preferences.
While the study establishes the usability of interactive auditory graph exploration, it does not directly evaluate the incremental effects of vibrotactile feedback or compare auditory and combined auditory-vibrotactile feedback on objective graph comprehension. This distinction motivates HaptiGraph's investigation of whether coordinated haptic and acoustic cues provide measurable benefits for accessible mathematical graph interpretation.

Does combining spatially meaningful vibrotactile feedback with auditory sonification improve nonvisual comprehension of mathematical function graphs compared with auditory feedback alone, and under what conditions do different mappings help or hinder users?


Fan et al. (2022) — Slide-Tone and Tilt-Tone: 1-DOF Haptic Techniques for Conveying Shape Characteristics of Graphs to Blind Users
Fan et al. investigated how simple haptic cues can augment auditory sonification for blind and visually impaired users exploring line graphs. They introduced two refreshable, one-degree-of-freedom interfaces: Slide-tone, which communicates graph height through motorized finger displacement, and Tilt-tone, which communicates local slope through fingerpad inclination. Both interfaces combine haptic feedback with pitch-based sonification and speech-based value retrieval.
Following formative workshops with three participants, the authors conducted a controlled within-subject evaluation with eight blind or low-vision participants. The evaluation compared interactive tactile graphics, sonification alone, Slide-tone and Tilt-tone across maximum localization, value comparison, value retrieval and mean estimation tasks. No statistically significant differences in task accuracy were detected across conditions. However, Tilt-tone supported significantly faster task completion than interactive tactile graphics, and participants reported qualitative benefits from the additional shape information provided by haptic feedback.
The findings demonstrate that audio-haptic graph exploration is established prior work, while revealing important unresolved questions concerning modality integration, task complexity, feature-specific comprehension and feedback mappings. Unlike the motorized displacement and inclination mechanisms investigated by Fan et al., HaptiGraph could examine vibrotactile-acoustic mappings and adaptive feedback for mathematical functions. A rigorous evaluation should determine whether these approaches offer measurable advantages for difficult mathematical properties, rather than assuming that additional haptic information necessarily improves performance.

Paper explores whether a system with haptic cues and auditory cues can help a blind or low vision user understand the mathematical systems
Participants appreciated the additional haptic cues to the sonfiication but there was no statistical improvement on understanding the graphs


Research Problem: Existing graphical representations are insufficient to conveying shape characteristics 
Solution: One degree of freedom audio haptic graph discovery feedback systems
System 1: Slide tone: motorized system that helps see graph height
System 2: Tilt Tone: fingerpad inclination  communicates graph slope

Audio: function value matches to pitch
Haptic: feedback is done through physical displacement or contact inclination not vibration
Interaction: slider with spoken values on demand
3 participants in design workshops
8 participants in controlled workshops

Objective metrics: time taken and accuracy across 4 reading graph tasks 
Subjective metrics: Perceived performance, frustrations, mental effort and interviews

Tactile graph representation which is just raised with raised lines
Tilt Tone and Tactile graph representations show comparable accuracy but the tilt tone is faster (33 s to 50s)


Slide Tone:
Higher y values would get greater finger displacement
User feels peaks and valleys
Audio pitch simultaneously represents y values


pfinger(x)f(x)
Tilt Tone:
1st order inclination feedback
Instead of height the system rotates a small platform under the finger
Stepper slopes make the platform go more to one side
Negative slopes make it go the other side
Audio pitch provides the y value description


(x)(f'(x))

Maximum absolute angle is put at 60 degrees
The authors used a rail with approximately 20 cm of horizontal exploration space, a motorized slider, a servo-driven tilt platform, and a Teensy 3.2 microcontroller.
The implication to HaptiGraph is that this is different to the vibrotactical approach we are trying to take.

User Studies

Condition A: Embossed graphs with just spoken values
Condition B: Sonifications only with just audio pitch
Condition C: Audio + finger displacement 
Condition D: Audio + finger inclination


Tasks
Task

What it measured
Maximum localization
Identify where the global maximum occurs
Value comparison
Determine which of two locations has a greater y-value
Value retrieval
Retrieve a specific y-value at a given x-value
Mean estimation
Estimate the average of a graph's values




One thing to note is that these studies are displayed on real-world datasets: COVID-19 infections, General Motors stock prices, unemployment-related Google searches, and a sample checking-account balance.

P value shows the extreme differences between the two given methodologies in a randomized setting

Main statistical findings
Outcome
Finding
Task accuracy
No statistically significant condition effect (χ²(3) = 0.80, reported p = .85)
Task time
Significant overall condition effect (χ²(3) = 9.26, p = .03)
Tilt-tone vs tactile graphics
Tilt-tone significantly faster (p = .02)
Perceived performance
Significant condition effect (p = .02)
Mental effort
Significant condition effect (p = .03)
Frustration
No significant condition effect (p = .23)



Haptic feedback for sure changed the user experience as to how to convey graphs and understand them, but there was no difference on the accuracy changes compared to sonication alone.


Qualitative findings

Sometimes qualitative findings are much better at showing final conclusions of the techniques


Feedback mechanism
What participants found useful
What remained difficult
Sonification only
Quick overview, rising/falling trends, relative heights
Curvature and precise slope changes
Slide-tone
Absolute heights, peaks, valleys, relative comparisons
Finger motion could be disorienting
Tilt-tone
Slope, curvature, intuitive perception of bumps and dips
Exact heights, ambiguity between tilt and fingerpad edge
Tactile graphics
Physical reference, multiple-finger exploration
Following complex, dense curves


An interesting thing to note is that tilt tone was a bit confusing to the users, the inclination was confused with the actual physical edge positioning of the point.
So vibration mapping should eliminate the confusion not add to it
6 out of 8 wanted the additional haptic feedback regardless of the lack of change in accuracy


Limitations and Feedback=
The authors explicitly identify several unresolved areas in Section 7 (pages 14–15).
Limitation identified in this study
Potential HaptiGraph opportunity
Tasks did not sufficiently distinguish between conditions
Evaluate difficult mathematical features, such as discontinuities, slope changes and asymptotes
Only one pitch-based sonification mapping was tested
Investigate complementary or adaptive audio-haptic mappings
Real-world graphs varied in their distribution of features
Build controlled graph sets balanced by feature type and difficulty
One-degree-of-freedom exploration limits global perception
Explore alternate navigation strategies or simultaneous haptic channels
Prototype hardware had size and response-time constraints
Investigate a lightweight mobile or wearable implementation
Participant familiarity and age could affect outcomes
Account for mathematical expertise, prior accessibility-tool experience and individual differences





1. Test harder graph features: Instead of just asking users to find the maximum or compare values, ask them to identify slopes, curvature, discontinuities, or complex patterns. This could reveal differences between the devices that simpler tasks missed.
2. Test complementary feedback: Investigate whether sound and touch can communicate different but useful information simultaneously.
Audio: Communicates the graph's height, f(x).
Haptics: Communicates its slope, f'(x).
Together, users might understand the graph better than with either method alone.
For HaptiGraph: You could test whether vibration helps users identify difficult mathematical features while audio communicates the function's values.
Novelty Aspect

This paper makes a generic claim such as "HaptiGraph is the first system combining haptic feedback with sound for accessible graph exploration" indefensible.
Instead, I would investigate three more precise directions.
A. Feature-specific adaptive feedback
Rather than treating every graph region equally, vary feedback around extrema, discontinuities, asymptotes and high-curvature regions. Test whether adaptation improves particular comprehension tasks.
Potential novelty: algorithmic mapping and evidence of task-specific benefits.
B. Mobile vibrotactile-acoustic interaction
Investigate how vibration-based cues on ordinary mobile or wearable hardware compare with audio-only exploration.
Potential novelty: accessible interaction mappings using commodity hardware, not merely portability.
C. Mathematical concept comprehension
Move beyond basic graph reading to recognizing domain restrictions, piecewise behavior, asymptotic behavior and other mathematical properties.
Potential novelty: an educational contribution supported by learning and transfer outcomes.

A stronger experimental design for HaptiGraph
The lesson from this paper is to select tasks that actually require the new feedback mechanism.
Experimental task
Why it matters
Identify a discontinuity
Tests whether tactile events help distinguish breaks from continuous curves
Distinguish local versus global extrema
Tests structural comprehension
Estimate relative steepness
Tests understanding of first-order properties
Identify asymptotic behavior
Tests recognition of difficult graph characteristics
Reconstruct or describe a graph
Evaluates the user's mental representation
Interpret an unfamiliar function after training
Tests transfer rather than memorization

I would compare audio-only, static audio-haptic, and adaptive audio-haptic conditions if all three are implemented.
Accuracy, completion time, workload and confidence would be useful outcomes, but you should also measure feature-specific errors and record how users navigate the graph.
Crucially, a study with no significant overall accuracy difference can still contribute if it provides convincing evidence about which feedback mappings support which kinds of understanding.

By feature specific errors this is what it means:
Feature-specific errors measure which particular graph characteristics users struggle to understand, such as slopes, discontinuities, asymptotes, or maxima, rather than just overall accuracy. For HaptiGraph, tracking these errors could reveal whether combining audio and vibration improves understanding of certain mathematical features, even if overall performance remains similar. This would help establish a more specific and meaningful contribution for an ACM CHI publication.


Ramloll et al. (2000) — Constructing Sonified Haptic Line Graphs for the Blind Student: First Steps
Ramloll et al. presented an early approach for making mathematical line graphs accessible to blind students through combined auditory and force-feedback haptic interaction. Their system employed a PHANToM haptic device to render virtual graph surfaces, pitch-based sonification to communicate function values, spatial audio to support position awareness, and speech output for detailed coordinate retrieval.
Using a participatory design approach, the researchers observed classroom activities involving blind students and investigated preliminary haptic interface designs. Their findings highlighted the challenges associated with producing static tactile graphics, tracing complex curves, distinguishing overlapping graphs, and constructing accurate mental representations. Early trials suggested that groove-shaped virtual surfaces could facilitate curve following compared with raised virtual lines. The authors also proposed assisted curve tracking to balance user autonomy with navigational guidance.
As a preliminary design paper, the study did not provide a comprehensive controlled evaluation demonstrating improved task accuracy, efficiency, or mathematical comprehension for its proposed audio-haptic system. Nevertheless, it established foundational interaction principles for multimodal graph accessibility.
For HaptiGraph, this work demonstrates that combining audio with physically guided graph exploration is established prior art. Potential opportunities therefore lie in evaluating more accessible vibrotactile interfaces, feature-specific feedback, adaptive assistance, and the effects of these mechanisms on mathematical comprehension through controlled studies.

The main point of this paper is that it serves as the understanding point of the historical nature of Haptigraph’s research

Unlike side tone where there were controlled evaluations, this paper introduces the early system combination of force-feedback haptics, spatial audio, and speech to help blind students explore line graphs.
The main contribution of this paper is that it introduces accessibility challenges rather than proving which interaction is the best


Research problem: Blind students have limited access to learning interactive line graphs
Proposed solution: a dynamically generated audio-haptic graph exploration system
Hardware related paper
Auditory feedback: pitch based sonification, 3D spatial sound and speech
Haptic feedback: force feedback surfaces that users explore with a stylus
Interaction: user follows the graph with a stylus, with force feedback corrects the path
Graph information: Coordinates, curve shapes, intersections, trends
Design methodology: user participation or in class observation
The experiment had a small pilot with 3 blindfolded and 1 blind user
Quantitative Evaluation: No full controlled comparison or statistical results for the proposed system
Main contribution: the first paper to combine haptic and auditory feedback


Grooves vs raised line: the grooves give repeated forced feedback pattern to allow the user to follow a line, while the raised line just holds the stylus in place. The grooves performed better but again no formal study was done.


The researchers wanted to establish the need for their research:
Classroom observations (6 students): Watched blind students learn, read, and physically construct graphs to understand their difficulties.
Preliminary haptic pilot (4 people): Tested virtual graph surfaces, including raised lines and grooves, to see which were easier to follow.
Earlier experiments: Referenced findings from other studies showing how audio and haptic feedback could help people understand data.

Again the paper had no statistical analysis it just shows a precedence on how combining different interactions could improve the graph comprehension:

It means the authors referenced a previous experiment that was separate from their current research.
Previous study: Tested whether combining sound pitch and speech helped blindfolded users understand numerical data in tables better than speech alone. It found statistically significant improvements.
Current study: Investigated using a PHANToM haptic device with sound to explore line graphs, but did not establish statistically significant improvements.
TL;DR: The authors used results from earlier research to support the idea that combining different types of feedback could be beneficial. However, those results do not prove that their own haptic graph system works better.




This paper also introduces the issues with graph discrimination and how to get intersections to be communicated to the user:
For Haptigraph:
using distinctive vibration patterns to communicate different function identities or help users follow the intended curve at intersections.
So like describing f(x) = 2x+1 and g(x) = x^2 having intersections


This paper also deals with the exploration freedom that the user may have when dealing with the understanding of the graph. Haptigraph does not do this as the point just moves with a set speed or pace and sonification. This could be a point to explore.



List of limitations and improvements


Limitation or boundary
Potential HaptiGraph opportunity
Preliminary evaluation with very few participants
Conduct a sufficiently powered controlled evaluation with the target population
Reliance on specialized force-feedback hardware
Investigate accessible mobile or wearable vibrotactile feedback
No direct comparison of multiple feedback mappings
Compare audio-only, audio-haptic and adaptive feedback under controlled conditions
Ambiguity at intersections
Test distinctive tactile cues for multiple curves
Difficulty building a global mental representation
Investigate overview-first or guided exploration
Single-point stylus contact
Examine richer touch interactions or an additional wearable channel
Speech and spatial sound may interfere with classroom communication
Evaluate auditory workload and real-world use conditions
Limited evidence of educational effectiveness
Test mathematical understanding, retention and transfer

These are limitations of this 2000 paper. Later research may already have addressed some of them.


Improvements that can be made
A. Vibrotactile guidance for difficult features
Test whether vibration-based guidance helps users distinguish discontinuities, intersections, extrema or asymptotic behavior more accurately than audio alone.
B. Supporting mental graph reconstruction
Investigate whether combining audio and vibration improves the ability to describe, remember or reconstruct a graph after exploration.
C. Adaptive assistance
Study whether adjusting feedback or navigation assistance based on graph complexity or user behavior improves comprehension without taking away user control.

Robinson Moore et al. (2024) — Spatial Audio-Enhanced Multimodal Graph Rendering for Efficient Data Trend Learning on Touchscreen Devices
Robinson Moore et al. investigated the use of spatial audio in multimodal touchscreen-based graph exploration for blind and visually impaired users. Their approach combined vibration feedback for detecting graph elements with pitch modulation and stereo audio to convey finger location on the touchscreen. The system supported exploration of histograms and scatter plots using a commercially available Android tablet.
The authors conducted a formative study with five blind or visually impaired participants, comparing standard audio-vibration feedback with spatialized audio-vibration feedback. Participants explored graphs and subsequently reconstructed their trends from memory using tactile materials. The evaluation examined the identification of trend features, graph orientation, scale accuracy, and user preferences.
Descriptive findings suggested that spatial audio could support recognition of data trends, and most participants preferred the spatialized feedback scheme. However, participants' reconstructions exhibited reduced scale accuracy when spatial audio was enabled, suggesting a possible trade-off between trend recognition and spatial fidelity. Because the investigation involved only five participants and did not include inferential performance comparisons, its findings remain exploratory.
This work establishes important prior art for combining touchscreen vibration and spatial audio in accessible graph exploration. HaptiGraph could extend this research by investigating mathematical-function-specific haptic mappings, adaptive feedback, and whether these techniques improve feature comprehension while preserving accurate mental representations. Such claims would require comparative evaluation and verification against additional related work.
Closest paper to Haptigraph as it combines touch haptic feedback with auditory feedback and non-visual graph exploration
Unlike other papers the experiments also has a stage where participants are made to reconstruct the graph by memory as well rather than just answer questions about it 

Spatial audio appeared to help participants recognize data trends but also introduced errors when it came to reconstructing the graph by memory




Proposed solution: Touch screen multi modal graph exploration system that combines the vibrotactile layer with audio features
Graph types are histograms and scatter plots (not mathematical graphs)
Hardware was Galaxy S Tabs
Exploration Freedom: Continuous vibration when touching graph elements
Audio Feedback:
the system uses sound to tell blind users where their finger is on the touchscreen when they're not touching a graph element.
Pitch (up/down): Higher-pitched sound means the finger is near the top of the screen; lower-pitched sound means it's near the bottom.
Stereo direction (left/right): Sound comes more from the left headphone when the finger is on the left, and more from the right headphone when it's on the right.
When touching a graph element: The sound stops, and the tablet vibrates instead.
Example: If your finger is in the top-right empty area, you'll hear a high-pitched sound mainly in your right ear.

Interaction: through finger interaction
Experimental design: 
Spatial + vibration vs normal audio + vibration
They compared regular, non-directional sound with position-dependent spatial sound, both heard through headphones. The goal was to see whether spatial audio helped blind users understand where their fingers were on the graph.

5 blind participants
Evaluation: Explore Graphs and reconstruct them from memory
Main measurements:


Measurement
What it means
Example
1. Trend identification
Can users recognize the graph's overall pattern and important features?
Identifying two peaks in a histogram or a change in direction in a scatter plot
2. Orientation
Can users correctly remember the direction and alignment of the graph?
Reconstructing an upward-trending graph without accidentally tilting or rotating it
3. Scale
Can users accurately remember the graph's size and proportions?
Recreating a graph that occupies 70% of the screen at approximately the same size
4. Participant preferences
Which audio method do users prefer, and why?
Preferring spatial audio because it helps identify finger position

What did the researchers actually find?
Measurement
Findings with spatial audio
Trend identification
Slightly better average identification of certain graph features
Orientation
Slightly worse for histograms, slightly better for scatter plots
Scale
Worse for both graph types; users tended to reproduce less accurate proportions
Participant preferences
4/5 preferred spatial audio for histograms; 5/5 preferred it for scatter plots

These were preliminary descriptive findings from only five participants, not statistically confirmed improvements or declines.

Main findings: spatial audio with the vibrations led to promising trend recognition but showed no benefits in scale reconstruction
What this could mean for Haptigraph:

Outcome
Question
Feature comprehension
Can users correctly identify peaks, slopes and discontinuities?
Spatial accuracy
Can users accurately reconstruct where those features occur and how far apart they are?

HaptiGraph could improve recognition of mathematical features while still causing users to misjudge their positions.
That means you should ideally evaluate both, rather than relying only on feature-identification accuracy.

Statistical evidence: They observed that spatial audio might improve trend recognition, but they couldn't confidently conclude that it was better than standard audio. Their findings need validation through a larger, more rigorous study.


How did the vibration system work?
If there were graph elements present then the vibration starts, if empty spot seen then vibration stops and resume again
Vibration provides no distinction like the audio does its just there to show if the finger is on a graph element or not


The user explores the graphs, feel vibrations and listen to audio as fingers were moved upon them
Build a mental representations
Recreate the graph on WixStix (maybe researcher can draw it)


Measurement
What it evaluates
Inflection points
Whether important changes in the trend are recognized
Trend features
Whether peaks, modes and curve characteristics are reproduced
Orientation
Whether the reproduced graph points in the correct direction
Scale
Whether the reproduced graph has accurate proportions and size

This is particularly relevant for HaptiGraph because it evaluates the user's mental model, rather than only immediate task accuracy. There is going to be a need to build tests around this now for Haptigraph

Quantitative Results
Reconstruction scores on spatial + vibration vs regular audio + vibration




 Spatial audio attributed to worse scale reconstruction for both types of graphs 
While they get the pattern they do not understand the scale of it or how large the spread is of the graphs or the points.

Unlike the Slide-Tone/Tilt-Tone paper, in this paper there was no statistical inference done on this research as it was not done on a wider population and only 5 people.

The study provides promising exploratory evidence, not confirmation of a causal performance advantage.

Users in this paper preferred spatial audio which would be useful in Haptigraph


Qualitative Findings - What users struggled with
Three findings stand out.
Finding
What happened
Why it matters
Difficulty detecting small points
Participants sometimes moved past individual scatter-plot points before vibration became noticeable
Haptic feedback needs to be responsive enough for exploration speed
Difficulties interpreting scale
Spatial audio sometimes led to distorted mental representations of the graph
More information is not automatically better information
Different exploration strategies
Participants swept across the screen, retraced regions, or used a second finger as an anchor
Navigation technique can affect graph comprehension

The especially interesting finding: anchor fingers
One participant used two fingers simultaneously.
One finger remained at a reference location.
The other finger moved around to explore the graph.
The reference finger helped the participant maintain their sense of position.
The participant achieved relatively high reconstruction scores, but this was an individual observation, not evidence that two-finger exploration is universally superior.
For HaptiGraph: A reference point or a return-to-anchor feature might make it easier to understand discontinuities, compare peaks, or explore unfamiliar functions.




Limitations and additions
The authors identify four primary limitations in Section 6.
Limitation
Opportunity for HaptiGraph
Only five participants
Conduct a larger, carefully designed evaluation
Graphs were still relatively simple
Study more complex mathematical functions
Two-minute exploration limit
Give users adequate exploration time, or study time constraints explicitly
Technical difficulty tracing and detecting elements
Optimize haptic timing, point detection and navigational feedback


 Calibration would also help better the accuracy as users would understand the sonification and haptic feedback keys. This was not done in the original paper discussion.

Improvements to make based on this paper
A. Feature-specific vibrotactile mappings
Instead of using one vibration whenever a graph element is touched, develop distinguishable patterns for different mathematical features.
For example, different cues for extrema, discontinuities and steep slope changes.
B. Accurate mental-model construction
Test whether HaptiGraph helps participants correctly reconstruct functions without introducing the scale distortions observed in this paper.
This could be a stronger contribution than simply improving user preferences.
C. Adaptive multimodal feedback
Investigate whether different graph regions, user behaviors or mathematical tasks benefit from different feedback mappings.
The important research contribution would be demonstrating when adaptation helps and whether it reduces specific comprehension errors.

As for part c, this is where we can have the graphs listed, the users having 3 tries with a RL feedback loop and once the right RL mechanic is reached we can allow the user to make WIX stix of the graph.
For HaptiGraph, I would consider the following three conditions, provided the corresponding systems are implemented.
Condition
Feedback
A — Audio only
Sound and speech without vibration
B — Static multimodal
Sound with fixed vibration mappings
C — Adaptive multimodal
Sound with feedback adjusted to features or user behavior

Then evaluate users on both comprehension and mental representation.
Measurement
Example task
Feature accuracy
Identify discontinuities, extrema and asymptotes
Reconstruction accuracy
Reproduce the explored function from memory
Spatial accuracy
Identify relative positions and distances between features
Completion time
Time required for each task
Cognitive workload
Rate mental effort using a consistent workload instrument
Confidence
Report certainty in the interpretation

A particularly useful hypothesis would be that adaptive feedback improves feature recognition without reducing the accuracy of the user's overall mental representation.
This directly addresses the trade-off highlighted in the 2024 study.

Dobosz et al. (2026) — Adaptive Sonification of Mathematical Function Graphs
Dobosz et al. proposed an adaptive sonification framework for touchscreen-based exploration of mathematical function graphs by visually impaired users. Their approach models an auditory path surrounding a mathematical curve, with parameters controlling the width of a maximum-amplitude region and the spatial extent and shape of the surrounding audio transition. The authors further introduced the Sonification Index and Auditory Saturation measures to quantify the spatial density of auditory guidance and support parameter selection based on graph geometry and display characteristics.
Two repeated-measures experiments involving 21 participants evaluated the perceived usability of different sonification configurations. Results showed statistically significant effects of auditory plateau width and transition length, with estimated preferred values of approximately 52 dp and 84 dp, respectively. No statistically significant difference was established between the tested transition-curvature profiles. The findings suggest that auditory guidance requires a balance between ease of graph localization and excessive audio coverage.
Although the proposed framework supports geometry-dependent adaptation, the evaluation focused on subjective usability rather than objective mathematical comprehension or graph reconstruction. Furthermore, the study did not evaluate reinforcement-learning-based personalization or adaptive vibrotactile feedback. HaptiGraph could build on this work by investigating feedback policies informed by user exploration and comprehension, while measuring their effects on mathematical-feature recognition, reconstruction accuracy, and cognitive workload.


Paper explores the adaptive sonification of mathematical functions
There is a distinction though, as the adaptive approach in this paper deals with how sound is distributed around a graph based on graph geometry. My research with Haptigraph deals with the use of RL to adapt to auditory and haptic feedback based on user feedback and comprehension

Research Extraction Matrix

Research Problem: making mathematical function graphs easier to locate and trace around sound
Proposed solution: adaptive auditory guidance around the mathematical curves
Graphs: Linear, cubic, sinusoidal 
Samsung Galaxy Tabs are the hardware used.
Input: Finger exploration and voice commands
Feedback: Continuous sonification, spoken information, and audio proximity guidance
No dedicated haptic feedback evaluated
Participants: 21 BLV users of various vision abilities
Experiments: 2, testing auditory path width and sound- transition characteristics
Evaluate: subjective usability on a five point scale
For the statistical testings: use Friedman and post-hoc Wilcoxon signed-rank tests
Moderately wide auditory regions helped users locate and trace graphs better but excessive width reduced usability.
There is a mathematical adjustments of audio parameters based on the graph complexity and screen size
Research is very good for sonification mapping

What problem is the research trying to solve
How far away from a mathematical curve should audio feedback be available so users can locate and trace it without being overwhelmed by sound.

Too little audio, user could not locate the graph
Too much sound: Sound is present across a large region that it becomes difficult to distinguish the graph’s actual position and shape
The goal is to find a balance

The researchers use three main parameters:
Plateau width: the width around the graph producing the maximum-volume sound, this helps determine how precisely the user must position the finger

Slope length: distance outside that region over which the sound fades, this helps determine how early users receive guidance towards the graph

Slope curvature: shape of the volume increases or decreases, this determines how quickly the sound gets louder or quieter. 

Plateau Curve

This is the region surrounding the mathematical curve where the sound plays from, if its too narrow the graph would have to followed precisely which could be potentially harder to follow, while a wider plateau could be easier to find but ambiguous to understand.

Slope Length

This is not the slope of the mathematical function itself
It represents how far beyond the audio-guidance region can extend beyond plateau
For example when the user moves towards the curve:
Far away, is too little to no sound 
Getting closer, the sound gradually gets louder
Reaching the plateau. Is the maximum audio sound

This gives us the auditory equivalent of proximity guidance

Slope Curvature

Describes how the sound’s volume changes as the user’s fingers approach the curve
The researchers tested three profiles: linear, C=1; an exponent-based profile, C=3; and a root-based profile, C=1/3. (this is th esound amplitude curvature not the mathematical one)

Different profiles change how abruptly or gradually the audio intensity increases

What makes the system adaptive
The researchers introduce two mathematical measures to show this

Sonification Index (SI): estimates the total auditory guidance distributed around a curve.


SI=LP+2SCC+1

Where L is the length of the mathematical curve and P, S, and C is the parameters


Auditory Saturation (AS): normalizes the sonification index by the graph's exploration area:


AS=SIA
Where A represents the graph’s workspace area

In simpler terms, AS estimates how densely the graph’s surrounding space is filled with auditory guidance
For example:
A simple straight line may accommodate a wider auditory path 
A complicated wavy graph can produce overlapping or crowded audio- guidance regions

The model can therefore calculate narrower guidance regions for more geometrically complex graphs

This is a formula based adaptation rather than a model learning fro user’s success and failures 

The author derives the two main equations of sonification index and auditory saturation by selecting P and S based on the curve geometry, device dimensions and desired saturation level from the below equation:

Adaptive Sonification Equations — Dobosz et al. (2026)
1. Plateau width (P): Maximum-volume audio region around the graph.

P=ASA(C+1)L(5C+1)
2. Slope length (S): Distance over which audio gradually fades.

S2P=2ASA(C+1)L(5C+1)
Variables: AS = desired auditory saturation; A = screen graph area; L = curve length; C = audio amplitude-transition curvature.

HaptiGraph could leverage these mathematical formulations to dynamically parameterize acoustic feedback according to structural complexity, establishing appropriate audio-guidance spatial bounds and volume gradients around mathematical curves. This provides an algorithmic baseline for the sonification engine. Furthermore, a reinforcement learning framework could adaptively refine both auditory parameters and haptic cues in response to real-time interaction metrics, including trajectory velocity, localized re-exploration, and task-specific performance. Should a user encounter difficulty interpreting complex geometric features, the RL agent could dynamically expand the guidance boundary or modulate tactile signals. In summary, geometric equations adapt auditory feedback to the graph, whereas reinforcement learning personalizes multimodal cues to the user, potentially enhancing nonvisual mathematical comprehension.

Experimental Design
The authors conducted two experiments on 21 students from the age of 18-23



None of the testers had previous experience of graph-sonification systems
The researchers hid the graph visually so participants used fingers and auditory cues to locate and follow the mathematical curves
Crucially, participants were told beforehand whether the function was linear, cubic or sinusoidal.
This matters because the study was not testing whether users could independently identify unknown functions

After each condition they assign a score of 1-5 on how easy it was to locate and test the graph

This experiment only used the f(x) = x as the changes in graph complexity would not interfere with the results
Neither experiment tested graph reconstruction, mathematical comprehension accuracy, or completion time as its primary outcome. The focus was subjective sonification usability.

- Experiment 1 — How wide should the sound region be? Tested how close users needed to be to the graph to hear maximum-volume audio. Wider regions made graphs easier to find, but overly wide regions reduced precision.
- Experiment 2 — How should sound get louder as users approach the graph? Tested how far away sound should begin and how gradually its volume should increase.
TL;DR: Experiment 1 tested how wide the audio region should be, while Experiment 2 tested how sound should change as your finger gets closer to the graph.

Stats tools used
Chi-Square measures how far your actual data deviates from random chance, while the p-value tells you the exact probability that this deviation was just a fluke.
The Chi-Square score can range from zero to infinity, while the p-value must strictly range between 0 and 1.


Quantitative Results 




χ²(4) = 66.22: The Friedman test statistic. The 4 represents degrees of freedom (5 audio-width configurations − 1). A large statistic indicates substantial differences in participants' ratings.
p < 0.0001: If all five widths were equally rated in the population, the probability of observing a test statistic this extreme or more extreme would be less than 0.01%. This is statistically significant.
Pairwise tests: Researchers compared individual widths and found that 48 dp performed significantly better than 32 dp, but 64 dp was not significantly better than 48 dp.
52 dp (9.8 mm): The estimated optimal width based on a fitted curve, not a directly tested value.


The 96 dp configuration had the highest mean rating.
The Friedman test found a significant difference between slope lengths:

2(4)=17.19,p=0.0018
The fitted estimate for a preferred slope length was 84 dp (15.8 mm).
The general lesson is that auditory proximity guidance should extend far enough for users to find the curve, but not so far that sound loses its usefulness for localization.
C. Slope curvature
The authors found no statistically significant effect of the three tested volume-transition profiles:

2(2)=4.67,p=0.097
This does not prove that all volume-transition profiles are equally effective. It means this experiment did not establish a statistically significant difference between the tested curvature conditions.

Qualitative Results









Research Limitations


Experiment Design



Updated research question: Can feedback selected based on a user's behavior and comprehension improve their understanding and mental reconstruction of mathematical functions?

One caveat: for the RL approach to be convincing, you need to define its state, possible actions and reward signal. Three attempts alone do not make a system adaptive, and three trials per participant would generally be too little data to train a new RL policy from scratch.
A contextual-bandit approach or a policy trained on earlier interaction data may be more feasible.

What to reuse for this paper
Three ideas are especially useful.
A. Use auditory-path width as an adaptive parameter. Rather than only switching between different tones or vibration patterns, your agent could adjust the distance around the mathematical curve where audio guidance becomes noticeable.
B. Account for exploration speed. Faster movements may warrant broader guidance, while slower movements may benefit from greater spatial precision. Treat that as a hypothesis to test, not a proven universal rule.
C. Track auditory saturation. Their Sonification Index and Auditory Saturation measures could potentially serve as constraints for your audio feedback system, preventing the agent from selecting configurations that produce excessively dense sound.
One possible hypothesis for HaptiGraph is:
Behavior-adaptive haptic-acoustic feedback improves mathematical-feature comprehension and function reconstruction compared with fixed multimodal feedback, while maintaining spatial accuracy and manageable cognitive workload.


Gatto et al. (2024) — Accessible Mathematics: Representation of Functions Through Sound and Touch
Gatto et al. developed GraficiAccessibili, a mobile application for exploring mathematical functions through sonification, vibrotactile feedback, and spoken information. The system represents x-axis positions using metronome beats, communicates graph regions using musical notes, and provides vibration when users interact with axes and plotted curves. In an evaluation with 31 sighted participants, approximately 70% of function-identification responses were fully correct, with a mean System Usability Scale score of 76.12. Five visually impaired participants also took part in individualized evaluations, highlighting the value of multimodal exploration while identifying difficulties with precise spatial localization and the need for training.
This work establishes mobile audio-haptic mathematical graph exploration as prior art. HaptiGraph differs by explicitly encoding mathematical derivatives through distinct vibration properties and incorporating a bandit-based personalization mechanism. However, whether these differences improve comprehension remains an empirical question requiring controlled evaluation.

This paper has mobile vibrations + metronome + musical notes + speech.
It basically runs on a mobile and combines haptic feedback with sonification

The strongest distinction is what the vibration encodes and whether the feedback personalized through learning

Research Summary
The researchers built GraphiAccessibli, a mobile application that helps visually impaired users recognize and explore lines and parabolas through sound,touchscreen vibration and spoken coordinates.
The goal of this research is to make graph exploration accessible for BLV users through familiar tablets and smartphones rather than specialized tactile equipment 

How does the system work

Users enter the equation, listen to their graphs, or explore the Cartesian Plane with a finger

X axis position metronome beats each tick is the X position moving
Y axis quadrant is designated with a pentantonic scale which is just 5 notes, higher the y value the higher the note
Axis intersection is a bell sound
Axes and graph points is a touch triggered vibration
Coordinates is a spoken coordinate information
The main point is that the the sequence of notes would help the users distinguish rasing lines and parabolas 

For the haptics the researchers trigger the vibrations along the axes and intervals along the graph. It vibrates every 4 segments.
It also vibrates when you touch the x and y axis helping you identify the reference lines.
For GraphiAccessibli, vibrations mainly communicate “ you are touching the graph”
For HaptiGraph, vibration intensity communicates how steep the graph is, while pulse rhythm communicates how curved it is.

What experiments were conducted

31 sighted participants and 5 visually impaired participants
Thirty-one university students listened to the sonified graphs and answered 10 multiple-choice questions identifying lines or parabolas.
They could replay the sound as often as needed. The researchers measured answer accuracy, listening attempts, time and usability.





Shape
Correct recognition
Straight lines
79.8%
Vertical-axis parabolas
69.4%
Horizontal-axis parabolas
69.4%

The study shows it is easier to identify lines than parabolas. 
Participants struggled with exact graph positioning, particularly when distinguishing similar parabolas across the x axis
The paper does not establish a statistically significant improvement from adding haptic feedback because the main 31-person recognition test used auditory cues.

Experiment 2 - BLV

No standard experiment was ran on the 5 BLV participants
They didn't run the same standardized experiment comparing sound-only versus sound + vibration.
So they gathered useful feedback about the app, but couldn't reliably determine whether vibration improved performance.

Important observations:
Participants could use the sounds to understand general trends.
Vibration and speech helped users locate axes and curves.
Some users needed substantial training before the sounds became intuitive.
Participants reported that precise y-coordinate identification remained difficult.
Some requested directional guidance such as spoken left/right instructions.

Limitations 

The device dependent limitation is true for Haptigraph too


Direct Comparison


Feature
Gatto et al. (2024)
Current HaptiGraph
Ordinary mobile device
Yes
Yes
Mathematical function input
Yes
Yes
Audio sonification
Yes
Yes
Vibration feedback
Yes
Yes
Slope mapped to vibration intensity
Not reported
Yes
Curvature mapped to pulse rhythm
Not reported
Yes
Distinct extrema/zero-crossing feedback
Intersection bell; broader landmarks suggested as improvement
Implemented landmark-specific signals
Learning-based personalization
No
Three-preset epsilon-greedy bandit
Demonstrated personalization benefit
No
Not yet; bandit evaluated with synthetic rewards
Controlled BVI comparison
No
Not yet
Wikki Stix reconstruction
No
Proposed future evaluation





Defensible Claim
HaptiGraph investigates derivative-specific vibrotactile encoding and learning-based personalization of feedback for mathematical graph comprehension.

What HaptiGraph can learn from this paper
The users could know when the graph rose or fell but could not recognize precise y value. This reinforces the finding from Robinson Moore et al. that trend recognition and spatial accuracy need separate measurements.
Calibration is needed so users know what the cues for audio and vibration are

Controlled experiment should look like this
Group
Feedback
A
Sound only
B
Sound + fixed vibration
C
Sound + adaptive vibration








TactualPlot: Spatializing Data as Sound Using Sensory Substitution for Touchscreen Accessibility — Chundury et al. (2024)
Chundury et al. (2024), in their paper “TactualPlot: Spatializing Data as Sound Using Sensory Substitution for Touchscreen Accessibility,” introduced a touchscreen-based sonification system designed to support nonvisual exploration of scatterplots by blind users. The system maps the density of data points surrounding a user's finger to auditory pitch, allowing users to perceive spatial distributions and trends through touch-driven exploration. It also incorporates spoken information and multi-finger interaction to support more detailed examination of chart regions. The authors considered adapting the size of the sampled region based on finger movement speed but did not implement this mechanism in the evaluated prototype. Through participatory design and small-scale expert evaluations with blind users, the researchers demonstrated the potential of touchscreen sonification for accessible data exploration while identifying challenges related to learning auditory mappings and maintaining spatial awareness. However, the study did not establish quantitative improvements over conventional tactile graphics or evaluate personalized feedback. Unlike TactualPlot, which focuses on representing scatterplot density through sound, HaptiGraph targets mathematical function comprehension by encoding function height through audio pitch, slope through vibration intensity, and curvature through vibration rhythm. HaptiGraph further investigates whether learned personalization of haptic feedback can improve graph comprehension beyond fixed multimodal mappings.

This paper investigates how touchscreen exploration behaviors can influence audio feedback. 

What is the research problem

Blind people use raised dotted paper to understand the information but these take time to produce and can not be changed dynamically
Tactual Plot tries to explore the same spatial exploration tactic by turning finger movement to sound

How does TactualPlot work?
Drag a finger with a continuous sound being played this helps with understanding the density of the points (more points higher the pitch)
Taps the region to get the number of points
To get axis details you just have to hear the click and the number attached to it

Most important part of the paper: adaptive sampling

The size of the sample area changes based on exploration speed
The quicker the finger moves the larger the area the slower the finger the smaller the area
But the actual paper does the density thing not the speed of exploration

Experimental Design

A blind person was used to design the system it becomes a participatory design
The researchers examined several types of tasks:
Task
What the user needed to do
Identify trends
Determine whether the dots generally rise, fall, or form clusters
Locate data
Find where points or groups of points are positioned
Estimate numerosity
Estimate how many dots are in a particular region


Important: Three sessions do not mean three different participants. They worked with one blind collaborator across three sessions.

Numerosity Trials
Getting the number of points from the graph



What they gound
They could identify some data locations and scatterplot characteristics using sound.
They needed time to learn what the different audio cues meant.
One reviewer preferred traditional tactile graphics because using multiple fingers to feel a physical graph could be faster and more intuitive.

For example, with a raised-dot graph, you can physically feel several regions simultaneously. With sonification, you need to interpret sounds while moving your fingers, which may require additional mental effort.
The expert reviewers could locate points and interpret some scatterplot characteristics, but they needed time to learn the audio representation. One reviewer preferred tactile graphics for faster multi-finger reading. 

6. Why is this important for HaptiGraph?
This is a useful lesson for your CHI paper.
TactualPlot demonstrates that an accessible interface can be technically promising without establishing that it improves comprehension compared with alternatives.
For HaptiGraph, you should go further by comparing:
Sound only
Sound + fixed haptics
Sound + adaptive haptics
Then measure graph-recognition accuracy, reconstruction accuracy, task completion time, and usability.

Main Findings and Limitations 

Touchscreen sonification can help users understand trends and spatial references, multiple fingers should be a consideration
The study is qualitative, small, and no learned personalization
What it does not establish: It does not demonstrate statistically significant superiority over tactile graphics, validate finger-speed adaptation, or test learned personalization. Its evaluation is primarily qualitative and involves a very small number of participants.
No haptic features 

Comparisons to HaptiGraph


What to take for HaptiGraph
Research could investigate whether learning a user's feedback preferences improves mathematical graph comprehension compared with fixed sonification and haptic mappings.
This is basically the haptic engine and sonification to the wix stix reconstructions
A particularly useful experiment would compare fixed audio-haptic feedback against learned haptic personalization, measuring recognition accuracy, reconstruction accuracy, and completion time with blind and low-vision participants.

Sound, Touch, or the Full Monty? A Comparative Study of Accessible Data Exploration Systems for Blind Users
Chundury et al. (2026), in their paper “Sound, Touch, or the Full Monty? A Comparative Study of Accessible Data Exploration Systems for Blind Users,” conducted a controlled within-subjects evaluation of three accessible data visualization interfaces: Olli, a screen-reader-based chart description system; TactualPlot, a touchscreen sonification interface; and Monarch, a refreshable tactile display. Ten blind participants completed 360 data-analysis tasks across bar charts, pie charts, line charts, and scatterplots, involving individual value identification, pairwise comparison, and trend analysis. TactualPlot achieved the highest descriptive accuracy (72.5%), followed by Monarch (69.2%) and Olli (66.7%), although differences in accuracy were not statistically significant. In contrast, task completion times differed significantly across systems, with Monarch providing the fastest average performance (98.98 seconds), compared with Olli (121.42 seconds) and TactualPlot (129.33 seconds). Subjective workload assessments further revealed differences in mental demand, physical demand, temporal demand, effort, and perceived performance. The findings highlight trade-offs between spatial overview, precise numerical access, and the cognitive demands of auditory feedback. However, the study compared complete interfaces with different hardware and interaction techniques rather than isolating individual sensory modalities, and did not investigate learned personalization or smartphone vibrotactile encodings. Building on these findings, HaptiGraph investigates mathematical function exploration through complementary audio and derivative-based vibration mappings, with the goal of evaluating whether personalized haptic feedback improves graph comprehension relative to fixed multimodal feedback.


This paper is particularly important because it directly compares three accessible graph-exploration systems using a controlled study with 10 blind participants.

Three systems are:
Olli: Graph exploration through spoken descriptions and screen-reader navigation.
TactualPlot: Exploring a touchscreen with your fingers while hearing sounds representing the data.
Monarch: Exploring a physical, refreshable raised-dot display with your fingers.


The researchers tested this on bar charts, pie charts, line charts, and scatterplots.
Measured on completion time, measuring accuracy, and perceived workloads

The distinction is that the study compares three different interfaces, not just sound and vibrations
The problem that researchers are trying to solve is:
Blind users have several disadvantages:

Screen readers can announce the numbers digit by digit but hearing so many numbers all at once can make it hard to understand the overall shape of the graph.
Tactile displays let users physically feel the shape, but complicated graphs can become cluttered
Touchscreen sonification provides interactive sounds, but users must learn what different pitches mean.


Researchers wanted to know which system would be the best rather than combining all the systems together 

Olli: converts charts to a structural text. Users navigate with arrow keys to move between 
TactualPlot: 
Human-wise Monarch: physically raised pins that the user can physically feel the the pins to understand the graph

What exactly does TactualPlot sonify in this paper?

Pie Chart: selected portion of the graph 
Bar Chart: height or value of the bar
Line Chart: y value of the line, higher y value, higher the pitch (not novel for Haptigraph)
Scatter Plot: number of points of the plot or region near the finger
What experiment did they conduct?

10 participants
36 tasks per participant 
360 total tasks
Each participant explored four chart types and completed three types of tasks:
Task
Example
Single-point identification
What is the value of a particular bar?
Pairwise comparison
Which of two values is larger?
Trend analysis
Is the data generally increasing, decreasing, or clustered?

The researchers prepared 24 charts with two complexity levels, counterbalanced device order, and provided approximately 10 minutes of training per system (sometimes up to 17 minutes).

They measured accuracy, task completion time, and perceived workload using NASA-TLX, a questionnaire assessing mental demand, physical demand, time pressure, effort, perceived performance, and frustration.
Results





Pie charts were easiest overall, while scatterplots had the lowest accuracy and line charts took the longest.
Pairwise comparison was also the hardest task type, with 57.5% accuracy, compared with 75.8% for single-point identification and 75.0% for trend analysis



The qualitative feedback helps explain the numbers.
Olli: Users appreciated getting exact numerical values but found lengthy spoken descriptions mentally demanding.
TactualPlot: Users liked the ability to hear changes while exploring with their fingers. However, small pitch differences could be difficult to distinguish, and overlapping sounds from multiple data series became confusing.
Monarch: Users appreciated quickly feeling the overall shape. However, dense scatterplots could become difficult to distinguish because many raised pins were close together. Zooming sometimes caused users to lose their spatial reference.
A recurring theme was that participants wanted a combination of quick shape exploration and precise numerical information.



6. What are the study's limitations?
Limitation
Why it matters
Only 10 participants
Findings may not generalize to all blind users
Different hardware and interfaces
Cannot isolate the effect of sound versus touch alone
Limited training
Participants may improve with longer practice
Different familiarity levels
Many users were more familiar with Braille or screen readers than sonification
Static charts on Monarch
Does not fully test the device's interactive possibilities
No learned personalization
Does not test whether user-specific feedback improves comprehension
No phone vibration experiment
Does not directly evaluate HaptiGraph-style vibrotactile feedback

Task timing also included think-aloud discussion, and each trial had a maximum duration of 240 seconds. Those details matter when interpreting speed differences.



What to take for Haptigraph
For your CHI study, the most valuable next step would be a controlled comparison of sound-only, sound + fixed haptics, and sound + learned adaptive haptics. You should measure mathematical feature identification, shape reconstruction, completion time, and workload.
Can personalized derivative-based haptic feedback improve mathematical graph comprehension and reduce effort compared with fixed multimodal feedback?


MAIDR: Making Statistical Visualizations Accessible with Multimodal Data Representation
The research question: Can we give blind users several complementary ways to explore statistical charts, allowing them to choose the representation that works best for a particular task?

MAIDR was formed by joining 4 modes:
Braille: Tactile patterns on a refreshable Braille display.
Text: Spoken numerical and descriptive information through a screen reader.
Sonification: Non-speech sounds representing data patterns.
Review: Structured access to detailed chart information.
The paper calls it BTS+R

The novelty of this research was that it combines braille with other multimodal features with user autonomy



The system supports bar plots, heatmaps, box plots, and scatterplots with smoothed trend lines.

How does MAIDR work?
It is a web based JavaScript framework. It has a chart creator supplies a chart image and a JSON file describing its data, labels, and structure. MAIDR uses this to create the multimodal experience for the user.



Relative bar height
Encoded level
0–25%
Level 1
26–50%
Level 2
51–75%
Level 3
76–100%
Level 4


The encoding can help users check different graphs or data but due it only being 4 levels it cant convey precise values thats why other modes are available 

The screen reader announces information about the currently selected point.
It offers two levels of detail:
Verbose: “Cut is Fair, Count is 1610.”
Terse: “Fair, 1610.”
This allows users to decide whether they need complete context or quick numerical access.


What can Haptigraph learn from this
The strongest research opportunity is therefore to investigate whether adaptive derivative-based haptic feedback actually improves mathematical comprehension, compared with fixed multimodal feedback.
MAIDR demonstrates that users differ in their sensory abilities, familiarity, and preferred exploration sequences. This gives HaptiGraph a strong motivation for adaptive feedback, but it also suggests the adaptation should remain transparent and adjustable.

For a CHI study, I would use MAIDR to motivate these design decisions:
Allow users to override the automatically selected haptic intensity.
Provide a short tutorial explaining the meanings of pitch, vibration strength, and vibration rhythm.
Measure performance separately for tasks such as identifying maxima, minima, increasing/decreasing intervals, and curvature changes.
Compare sound-only, fixed sound + haptics, and adaptive sound + haptics.
Log interaction sequences and collect interviews to understand why particular feedback configurations help or hinder participants.
Seo et al. (2024), in MAIDR: Making Statistical Visualizations Accessible with Multimodal Data Representation, introduced a web-based system that integrates sonification, screen-reader text, refreshable Braille patterns, and an auxiliary review mode to support nonvisual exploration of statistical visualizations. The system enables users to navigate bar plots, heatmaps, box plots, and scatterplots while selecting and combining modalities according to their preferences. In a study with 11 blind participants, the authors observed diverse exploration strategies, including overview-first and detail-first approaches, and found that the perceived utility of each modality varied across users and visualization types. These findings emphasize the importance of multimodal flexibility and user autonomy in accessible data exploration. While MAIDR supports user-directed configuration, it does not investigate automatically learned feedback policies or derivative-based vibrotactile representations of mathematical functions. Building on these insights, HaptiGraph investigates the potential of mobile audio-haptic encodings and adaptive feedback for supporting mathematical-function comprehension.


