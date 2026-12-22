/* Catálogo de recomendaciones aportado por el profesional; seleccionar y revisar antes de emitir. */
(function(global){
'use strict';
const items=[
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "MEDIDAS GENERALES",
    "texto": "Cumplir el tratamiento médico prescrito, mantener una adecuada higiene personal, procurar una alimentación equilibrada y una hidratación acorde con las necesidades individuales. Vigilar la evolución del cuadro clínico y la aparición de signos de alarma. Acudir a los controles médicos programados."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "ADHERENCIA TERAPÉUTICA",
    "texto": "Administrar los medicamentos conforme a la dosis, vía, frecuencia y duración establecidas en la prescripción médica. No modificar, suspender ni duplicar las dosis por cuenta propia. Informar al profesional tratante sobre cualquier dificultad relacionada con el cumplimiento del tratamiento."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "NO AUTOMEDICACIÓN",
    "texto": "Evitar el consumo de medicamentos, antibióticos, suplementos o productos naturales sin previa valoración profesional, debido al riesgo de reacciones adversas, interacciones farmacológicas y complicaciones clínicas."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "CONTROL MÉDICO",
    "texto": "Acudir a una nueva valoración médica en el plazo establecido para verificar la evolución clínica, evaluar la respuesta terapéutica y determinar la necesidad de modificar o continuar el tratamiento indicado."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "VIGILANCIA DOMICILIARIA",
    "texto": "Mantener vigilancia de la evolución de los síntomas, registrando cualquier cambio relevante en el estado general, aparición de nuevas manifestaciones clínicas o empeoramiento de las existentes."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "EXÁMENES COMPLEMENTARIOS",
    "texto": "Realizar los estudios de laboratorio, imagen u otros procedimientos diagnósticos solicitados, siguiendo las instrucciones de preparación correspondientes. Presentar los resultados al médico tratante para su interpretación y seguimiento."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "INTERCONSULTA",
    "texto": "Acudir a valoración por la especialidad médica indicada, llevando los antecedentes clínicos, resultados de exámenes complementarios y listado actualizado de medicamentos utilizados."
  },
  {
    "grupo": "Medidas generales y seguimiento médico",
    "titulo": "REACCIONES ADVERSAS",
    "texto": "Vigilar la aparición de manifestaciones adversas asociadas al tratamiento farmacológico. Comunicar cualquier reacción inesperada al profesional tratante. En caso de dificultad respiratoria, inflamación facial, pérdida de conciencia u otra reacción grave, solicitar atención de emergencia inmediata."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "DISTANCIAMIENTO EPIDEMIOLÓGICO",
    "texto": "Mantener distanciamiento físico y limitar temporalmente el contacto interpersonal debido a las condiciones clínicas y epidemiológicas del cuadro actual, con la finalidad de disminuir el riesgo de transmisión y propagación de enfermedades infectocontagiosas. Evitar reuniones, aglomeraciones y contacto estrecho con personas vulnerables durante el periodo establecido por el médico tratante."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "DISTANCIAMIENTO PREVENTIVO",
    "texto": "Reducir temporalmente la exposición a espacios concurridos y el contacto físico estrecho como medida preventiva y de protección de la salud individual y colectiva, sin que esta recomendación implique necesariamente la confirmación de una enfermedad transmisible."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "AISLAMIENTO DOMICILIARIO",
    "texto": "Permanecer en el domicilio durante el periodo médicamente indicado, limitando el contacto con otros integrantes del hogar y aplicando las medidas de prevención correspondientes a la vía de transmisión de la enfermedad sospechada o confirmada."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "BIOSEGURIDAD",
    "texto": "Cumplir las medidas de higiene y prevención de infecciones, incluyendo el lavado frecuente de manos, higiene respiratoria, limpieza de superficies de contacto habitual, ventilación de espacios y utilización de medidas de protección personal cuando estén indicadas."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "HIGIENE DE MANOS",
    "texto": "Realizar lavado frecuente de manos con agua y jabón durante al menos 20 segundos, especialmente antes de consumir alimentos, después de utilizar el sanitario, después de toser o estornudar y antes de manipular medicamentos o heridas."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "USO DE MASCARILLA",
    "texto": "Utilizar mascarilla de protección correctamente ajustada, cubriendo nariz y boca, cuando exista riesgo de transmisión respiratoria, especialmente en espacios cerrados, establecimientos sanitarios o durante el contacto con personas vulnerables."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "HIGIENE RESPIRATORIA",
    "texto": "Cubrir la nariz y la boca con el pliegue interno del codo o un pañuelo desechable al toser o estornudar. Desechar adecuadamente los pañuelos utilizados y realizar higiene de manos inmediatamente después."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "VENTILACIÓN DE ESPACIOS",
    "texto": "Favorecer la circulación y renovación del aire en espacios interiores, especialmente en habitaciones compartidas. Evitar, en lo posible, ambientes cerrados, poco ventilados y con alta concentración de personas cuando exista riesgo de transmisión respiratoria."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "PROTECCIÓN DE CONTACTOS",
    "texto": "Evitar la exposición innecesaria de adultos mayores, lactantes, personas inmunodeprimidas y pacientes con enfermedades crónicas a individuos con síntomas potencialmente infecciosos."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "PROFILAXIS",
    "texto": "Cumplir las medidas profilácticas específicamente indicadas por el profesional tratante, incluyendo inmunización, protección frente a agentes infecciosos o tratamiento preventivo cuando corresponda, de acuerdo con los antecedentes clínicos y el riesgo de exposición."
  },
  {
    "grupo": "Bioseguridad y prevención epidemiológica",
    "titulo": "CONTROL EPIDEMIOLÓGICO",
    "texto": "Mantener vigilancia de posibles síntomas en contactos cercanos y seguir las recomendaciones sanitarias correspondientes a la enfermedad sospechada o confirmada, incluyendo los estudios diagnósticos y controles médicos que se consideren necesarios."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "REPOSO RELATIVO",
    "texto": "Disminuir temporalmente las actividades que impliquen esfuerzo físico considerable, procurando periodos adecuados de descanso y realizando únicamente actividades cotidianas que sean bien toleradas y compatibles con el estado clínico."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "REPOSO FÍSICO",
    "texto": "Suspender temporalmente las actividades físicas intensas, deportivas y laborales que puedan agravar el cuadro clínico o interferir con el proceso de recuperación, durante el periodo establecido por el profesional tratante."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "REPOSO ABSOLUTO",
    "texto": "Limitar la movilización y permanecer en reposo conforme a la indicación médica específica, adoptando las medidas necesarias para prevenir complicaciones asociadas a la inmovilidad. Esta medida deberá aplicarse únicamente cuando exista una justificación clínica."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "REPOSO DOMICILIARIO",
    "texto": "Permanecer en el domicilio durante el periodo indicado, evitando actividades que puedan comprometer la recuperación clínica. Cumplir el tratamiento prescrito y mantener vigilancia de la evolución de los síntomas."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "RETORNO PROGRESIVO",
    "texto": "Reincorporarse de manera gradual a las actividades físicas, laborales, académicas y sociales, de acuerdo con la recuperación clínica y la tolerancia individual, respetando las restricciones médicas o epidemiológicas que correspondan."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "REPOSO VOCAL",
    "texto": "Disminuir temporalmente el uso de la voz, evitando gritar, cantar, hablar durante periodos prolongados o susurrar de manera forzada. Mantener una adecuada hidratación y evitar la exposición a sustancias irritantes."
  },
  {
    "grupo": "Reposo y recuperación física",
    "titulo": "HIGIENE DEL SUEÑO",
    "texto": "Mantener horarios regulares de descanso, procurar un ambiente adecuado para dormir, reducir la exposición a dispositivos electrónicos antes de acostarse y evitar sustancias estimulantes durante las horas previas al sueño."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "HIDRATACIÓN ADECUADA",
    "texto": "Mantener un aporte regular de líquidos, preferentemente agua segura para el consumo humano, adaptado a la edad, actividad física, condiciones ambientales y estado clínico. Respetar las restricciones hídricas establecidas por el profesional tratante, cuando corresponda."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "HIDRATACIÓN ORAL",
    "texto": "Realizar ingesta de líquidos en pequeñas cantidades y de manera frecuente, especialmente ante cuadros febriles, gastrointestinales o condiciones que ocasionen pérdidas de líquidos. Vigilar la tolerancia oral y la frecuencia urinaria."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "REHIDRATACIÓN ORAL",
    "texto": "Utilizar sales de rehidratación oral preparadas con la cantidad exacta de agua segura indicada en el envase. Administrar en pequeñas cantidades y de forma frecuente para favorecer la tolerancia y recuperar las pérdidas de líquidos y electrolitos."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "ALIMENTACIÓN EQUILIBRADA",
    "texto": "Mantener una alimentación variada y nutricionalmente adecuada, priorizando alimentos frescos, frutas, verduras, legumbres, cereales integrales y fuentes saludables de proteínas. Moderar el consumo de productos ultraprocesados."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "ALIMENTACIÓN DE FÁCIL DIGESTIÓN",
    "texto": "Priorizar temporalmente alimentos de fácil tolerancia digestiva, preparados mediante métodos de cocción sencillos. Evitar aquellos alimentos que intensifiquen las molestias gastrointestinales y reincorporar progresivamente la alimentación habitual conforme a la evolución clínica."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "ALIMENTACIÓN FRACCIONADA",
    "texto": "Distribuir la alimentación diaria en porciones moderadas y en horarios regulares, de acuerdo con la tolerancia gastrointestinal y los requerimientos nutricionales individuales."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "DIETA HIPOSÓDICA",
    "texto": "Moderar el consumo de sal y alimentos con elevado contenido de sodio, especialmente embutidos, conservas, productos ultraprocesados y condimentos industrializados, conforme a los objetivos terapéuticos establecidos."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "CONTROL DE AZÚCARES",
    "texto": "Moderar el consumo de azúcares añadidos, bebidas azucaradas y productos de elevada concentración de azúcares simples. Mantener una alimentación equilibrada conforme a las necesidades metabólicas individuales."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "APORTE DE FIBRA",
    "texto": "Incorporar progresivamente alimentos ricos en fibra, como frutas, verduras, legumbres y cereales integrales, manteniendo una hidratación adecuada según la condición clínica y la tolerancia gastrointestinal."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "HIGIENE ALIMENTARIA",
    "texto": "Consumir agua segura, lavar adecuadamente frutas y verduras, cocinar suficientemente los alimentos de origen animal y mantener condiciones apropiadas de conservación. Evitar la contaminación cruzada durante la preparación de alimentos."
  },
  {
    "grupo": "Alimentación e hidratación",
    "titulo": "RESTRICCIÓN HÍDRICA",
    "texto": "Ajustar el consumo diario de líquidos exclusivamente a la cantidad establecida por el profesional tratante, considerando la condición cardiovascular, renal o metabólica que justifique dicha restricción."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "CUIDADOS RESPIRATORIOS",
    "texto": "Mantener una hidratación adecuada, evitar la exposición al humo, polvo y sustancias irritantes, cumplir el tratamiento prescrito y favorecer el descanso durante el proceso de recuperación respiratoria."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "HIGIENE NASAL",
    "texto": "Realizar limpieza de las fosas nasales mediante soluciones salinas apropiadas, siguiendo la técnica y frecuencia recomendadas, con la finalidad de favorecer la eliminación de secreciones y mejorar la permeabilidad nasal."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "CONTROL DE TOS",
    "texto": "Vigilar las características, frecuencia y evolución de la tos, así como la aparición de expectoración, dificultad respiratoria, dolor torácico o fiebre. Evitar factores ambientales que puedan intensificar la irritación de las vías respiratorias."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "EVITAR IRRITANTES",
    "texto": "Evitar la exposición al humo de tabaco, aerosoles, productos químicos, polvo, vapores y otras sustancias capaces de exacerbar la sintomatología respiratoria o generar irritación de las mucosas."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "CONTROL DE TEMPERATURA",
    "texto": "Realizar mediciones de temperatura corporal mediante un termómetro adecuado, registrando los valores obtenidos y su relación con los síntomas. Administrar únicamente los medicamentos antipiréticos prescritos, evitando duplicidades farmacológicas."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "CONTROL DE SATURACIÓN",
    "texto": "Realizar monitoreo de la saturación periférica de oxígeno cuando esté médicamente indicado, utilizando un pulsioxímetro adecuado y registrando los resultados. Solicitar valoración ante cifras inferiores a los límites individualizados o aparición de dificultad respiratoria, independientemente de la lectura obtenida."
  },
  {
    "grupo": "Afecciones respiratorias",
    "titulo": "TERAPIA INHALATORIA",
    "texto": "Utilizar los dispositivos inhalatorios conforme a la técnica, dosis y frecuencia prescritas. Mantener una adecuada higiene del dispositivo y utilizar cámara espaciadora cuando esté indicada. Realizar enjuague bucal después de la administración de corticoides inhalados."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "CUIDADOS GASTROINTESTINALES",
    "texto": "Mantener una alimentación acorde con la tolerancia digestiva, favorecer una adecuada hidratación y evitar alimentos que intensifiquen los síntomas. Vigilar la aparición de dolor abdominal intenso, vómitos persistentes o alteraciones en las deposiciones."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "CONTROL DE DIARREA",
    "texto": "Vigilar la frecuencia, consistencia y características de las deposiciones. Mantener una adecuada reposición de líquidos y electrolitos, reforzar las medidas de higiene y evitar la automedicación con antibióticos o antidiarreicos."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "CONTROL DE VÓMITOS",
    "texto": "Favorecer la hidratación mediante pequeños sorbos de líquidos, incrementando progresivamente el volumen según la tolerancia. Vigilar la persistencia de los vómitos, disminución de la diuresis, dolor abdominal y compromiso del estado general."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "PREVENCIÓN DE DESHIDRATACIÓN",
    "texto": "Vigilar la aparición de sequedad de las mucosas, sed intensa, disminución de la frecuencia urinaria, mareos, debilidad y alteraciones del estado de conciencia. Mantener una adecuada reposición de líquidos de acuerdo con las pérdidas y la condición clínica."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "MEDIDAS ANTIRREFLUJO",
    "texto": "Evitar comidas excesivamente abundantes y alimentos que desencadenen los síntomas. No adoptar una posición horizontal inmediatamente después de comer y procurar un intervalo de dos a tres horas entre la última comida y el descanso nocturno."
  },
  {
    "grupo": "Afecciones gastrointestinales",
    "titulo": "CONTROL DEL ESTREÑIMIENTO",
    "texto": "Favorecer hábitos intestinales regulares mediante una adecuada hidratación, consumo progresivo de fibra y actividad física según tolerancia. Evitar el uso indiscriminado de laxantes o enemas sin valoración profesional."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CONTROL DE PRESIÓN ARTERIAL",
    "texto": "Realizar mediciones domiciliarias de presión arterial con un dispositivo validado, preferentemente de brazo, después de cinco minutos de reposo y manteniendo una postura adecuada. Registrar dos mediciones separadas por un minuto y presentar los resultados durante el control médico."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CONTROL GLUCÉMICO",
    "texto": "Realizar mediciones de glucemia capilar conforme a los horarios y frecuencia establecidos por el médico tratante. Registrar los resultados y su relación con la alimentación, actividad física y tratamiento farmacológico."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "PREVENCIÓN DE HIPOGLUCEMIA",
    "texto": "Mantener horarios regulares de alimentación y cumplir el esquema terapéutico indicado. Reconocer manifestaciones compatibles con hipoglucemia, como sudoración, temblor, palpitaciones, mareos o confusión, y aplicar el plan de actuación previamente establecido por el profesional tratante."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CONTROL DE PESO",
    "texto": "Realizar seguimiento periódico del peso corporal conforme a los objetivos clínicos individualizados, priorizando hábitos alimentarios sostenibles, actividad física adaptada y bienestar integral."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CONTROL CARDIOVASCULAR",
    "texto": "Mantener seguimiento de los factores de riesgo cardiovascular, cumplir el tratamiento prescrito, evitar el consumo de tabaco y adoptar hábitos saludables de alimentación y actividad física según la condición individual."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CUIDADO DEL PIE DIABÉTICO",
    "texto": "Inspeccionar diariamente los pies para identificar heridas, ampollas, cambios de coloración o alteraciones de la sensibilidad. Mantener una adecuada higiene, utilizar calzado apropiado y evitar caminar descalzo o manipular lesiones sin supervisión profesional."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "CONTROL DE EDEMAS",
    "texto": "Vigilar la aparición o incremento de inflamación en las extremidades, cambios en el peso corporal y dificultad respiratoria. Cumplir las medidas posturales, farmacológicas o de control de líquidos específicamente prescritas."
  },
  {
    "grupo": "Enfermedades crónicas y metabólicas",
    "titulo": "ACTIVIDAD FÍSICA",
    "texto": "Realizar actividad física regular, progresiva y adaptada a la edad, capacidad funcional, antecedentes médicos y condición clínica, evitando esfuerzos que generen síntomas o comprometan la seguridad del paciente."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "REPOSO ARTICULAR",
    "texto": "Disminuir temporalmente las actividades que generen sobrecarga sobre la articulación afectada, evitando movimientos dolorosos o esfuerzos que puedan agravar la lesión."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "CRIOTERAPIA",
    "texto": "Aplicar frío local durante intervalos de 15 a 20 minutos, utilizando una barrera de protección entre la piel y la fuente de frío. Evitar su aplicación directa o prolongada y respetar las contraindicaciones individuales."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "TERMOTERAPIA",
    "texto": "Aplicar calor local moderado cuando esté indicado, procurando una adecuada protección de la piel y evitando temperaturas excesivas, lesiones térmicas o su utilización sobre zonas con alteraciones de la sensibilidad."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "ELEVACIÓN DE EXTREMIDAD",
    "texto": "Mantener la extremidad afectada en una posición elevada durante los periodos de descanso, cuando esté indicado, con la finalidad de favorecer la disminución del edema y mejorar el confort."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "INMOVILIZACIÓN",
    "texto": "Mantener el dispositivo de inmovilización conforme a las indicaciones médicas, evitando retirarlo o modificar su posición sin autorización. Vigilar cambios de coloración, alteraciones de la sensibilidad, dolor intenso o inflamación progresiva."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "HIGIENE POSTURAL",
    "texto": "Adoptar posturas ergonómicas durante las actividades laborales, académicas y cotidianas. Evitar movimientos bruscos, posiciones forzadas y levantamiento inadecuado de cargas."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "REHABILITACIÓN FÍSICA",
    "texto": "Cumplir los ejercicios terapéuticos y sesiones de rehabilitación indicados por el profesional correspondiente, respetando los límites funcionales y evitando maniobras que exacerben el dolor."
  },
  {
    "grupo": "Afecciones musculoesqueléticas y traumatológicas",
    "titulo": "RESTRICCIÓN DE ESFUERZO",
    "texto": "Evitar temporalmente el levantamiento de objetos pesados, movimientos repetitivos y actividades de alto impacto que puedan interferir con la recuperación de la estructura anatómica afectada."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "HIGIENE PERSONAL",
    "texto": "Mantener adecuadas medidas de aseo corporal, utilizar ropa limpia y procurar el cuidado regular de la piel y mucosas, adaptando estas medidas a las condiciones clínicas individuales."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "CUIDADO DE HERIDAS",
    "texto": "Mantener la herida limpia y protegida de agentes contaminantes. Realizar las curaciones con la técnica, materiales y frecuencia establecidos por el profesional tratante, evitando la manipulación innecesaria de la zona afectada."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "VIGILANCIA DE HERIDAS",
    "texto": "Observar la aparición de enrojecimiento progresivo, aumento del dolor, inflamación, secreción purulenta, mal olor, fiebre o apertura de la herida. Solicitar valoración médica ante cualquiera de estas manifestaciones."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "CUIDADO DE SUTURAS",
    "texto": "Mantener los puntos de sutura o grapas en condiciones adecuadas de higiene y protección. Evitar manipulaciones, tracción excesiva o actividades que puedan ocasionar la apertura de la herida. Acudir al retiro de suturas en la fecha establecida."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "HIDRATACIÓN CUTÁNEA",
    "texto": "Mantener una adecuada hidratación de la piel mediante la utilización de productos emolientes compatibles con la condición dermatológica, evitando sustancias irritantes o productos que puedan desencadenar reacciones de hipersensibilidad."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "FOTOPROTECCIÓN",
    "texto": "Evitar la exposición solar intensa y prolongada, utilizar prendas de protección y aplicar protector solar de amplio espectro con factor de protección adecuado, renovando su aplicación según las instrucciones del producto."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "EVITAR RASCADO",
    "texto": "Evitar rascar, frotar o manipular las lesiones cutáneas, con la finalidad de prevenir lesiones secundarias, sobreinfección y alteraciones en el proceso de cicatrización."
  },
  {
    "grupo": "Higiene, piel y cuidado de heridas",
    "titulo": "CUIDADO DE LESIONES POR PRESIÓN",
    "texto": "Realizar cambios posturales conforme al plan de cuidados, mantener la piel limpia y protegida de la humedad, inspeccionar las zonas de apoyo y utilizar superficies de alivio de presión cuando estén indicadas."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "HIGIENE UROGENITAL",
    "texto": "Mantener una adecuada higiene de la región genital externa, utilizando productos suaves y evitando sustancias irritantes, duchas vaginales o productos perfumados que puedan alterar las condiciones naturales de la zona."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "CUIDADOS URINARIOS",
    "texto": "Mantener una hidratación acorde con la condición clínica, evitar la retención urinaria prolongada y vigilar cambios en la frecuencia, coloración y características de la orina, así como la aparición de dolor o ardor durante la micción."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "PREVENCIÓN DE INFECCIONES URINARIAS",
    "texto": "Mantener hábitos adecuados de higiene urogenital, hidratación conforme a las necesidades individuales y micción regular. Consultar ante la recurrencia de síntomas urinarios para determinar los factores predisponentes."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "ABSTINENCIA SEXUAL TEMPORAL",
    "texto": "Evitar temporalmente las relaciones sexuales cuando exista una condición clínica que lo justifique, respetando el periodo indicado y los criterios establecidos para disminuir el riesgo de complicaciones o transmisión de infecciones."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "PROTECCIÓN SEXUAL",
    "texto": "Utilizar métodos de barrera de manera correcta y constante durante las relaciones sexuales, con la finalidad de reducir el riesgo de infecciones de transmisión sexual y embarazos no planificados."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "CONTROL GINECOLÓGICO",
    "texto": "Acudir periódicamente a valoración ginecológica y realizar los estudios preventivos correspondientes, de acuerdo con la edad, antecedentes personales, factores de riesgo y recomendaciones profesionales."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "PLANIFICACIÓN FAMILIAR",
    "texto": "Recibir asesoramiento profesional sobre métodos anticonceptivos, considerando la condición clínica, antecedentes médicos, preferencias personales y potenciales contraindicaciones."
  },
  {
    "grupo": "Salud urinaria, sexual y reproductiva",
    "titulo": "CONTROL PRENATAL",
    "texto": "Cumplir los controles prenatales programados, realizar los exámenes complementarios solicitados, seguir las recomendaciones nutricionales y farmacológicas indicadas y vigilar la aparición de signos de alarma obstétrica."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "CESE DEL TABAQUISMO",
    "texto": "Evitar el consumo de productos derivados del tabaco y dispositivos electrónicos de administración de nicotina, así como la exposición al humo ambiental. Solicitar acompañamiento profesional para el abandono del consumo cuando sea necesario."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "EVITAR ALCOHOL",
    "texto": "Evitar el consumo de bebidas alcohólicas durante el proceso de recuperación clínica o cuando exista una contraindicación médica, especialmente si el consumo puede interferir con el tratamiento farmacológico prescrito."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "INMUNIZACIÓN",
    "texto": "Mantener actualizado el esquema de vacunación correspondiente a la edad, antecedentes clínicos, ocupación y factores de riesgo, conforme a las recomendaciones sanitarias vigentes."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "PREVENCIÓN VECTORIAL",
    "texto": "Utilizar repelentes autorizados, prendas que protejan la superficie corporal, mosquiteros y barreras físicas. Eliminar recipientes que acumulen agua estancada para reducir la proliferación de mosquitos transmisores de enfermedades."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "CONTROL PREVENTIVO",
    "texto": "Realizar evaluaciones médicas periódicas y estudios de detección precoz conforme a la edad, antecedentes personales, familiares y factores de riesgo individuales."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "PREVENCIÓN DE CAÍDAS",
    "texto": "Mantener los espacios de circulación libres de obstáculos, procurar iluminación adecuada, utilizar calzado seguro y evitar cambios bruscos de posición cuando exista riesgo de mareos o desequilibrio."
  },
  {
    "grupo": "Prevención y promoción de la salud",
    "titulo": "HIGIENE BUCODENTAL",
    "texto": "Realizar cepillado dental regular con pasta fluorada, complementar con higiene interdental y acudir periódicamente a valoración odontológica para prevenir enfermedades de la cavidad oral."
  },
  {
    "grupo": "Salud mental y bienestar emocional",
    "titulo": "MANEJO DEL ESTRÉS",
    "texto": "Incorporar estrategias saludables de regulación emocional, organización de actividades, descanso adecuado y técnicas de relajación. Identificar los factores desencadenantes de estrés y solicitar apoyo profesional cuando interfieran con el funcionamiento cotidiano."
  },
  {
    "grupo": "Salud mental y bienestar emocional",
    "titulo": "APOYO EMOCIONAL",
    "texto": "Favorecer un entorno de acompañamiento, comunicación y comprensión, manteniendo contacto con personas de confianza y evitando el aislamiento emocional prolongado."
  },
  {
    "grupo": "Salud mental y bienestar emocional",
    "titulo": "ACOMPAÑAMIENTO PSICOLÓGICO",
    "texto": "Acudir a valoración y seguimiento por profesionales de salud mental para desarrollar estrategias de afrontamiento, regulación emocional y recuperación del bienestar psicológico."
  },
  {
    "grupo": "Salud mental y bienestar emocional",
    "titulo": "AUTOCUIDADO",
    "texto": "Mantener hábitos saludables de descanso, alimentación, higiene personal y actividad física adaptada, procurando un equilibrio entre las responsabilidades laborales, familiares y personales."
  },
  {
    "grupo": "Cuidados pediátricos",
    "titulo": "VIGILANCIA PEDIÁTRICA",
    "texto": "Mantener supervisión por parte de un adulto responsable, vigilando el estado general del menor, comportamiento habitual, tolerancia alimentaria, hidratación, temperatura corporal y características de la micción y deposiciones."
  },
  {
    "grupo": "Cuidados pediátricos",
    "titulo": "ALIMENTACIÓN PEDIÁTRICA",
    "texto": "Mantener una alimentación apropiada para la edad y etapa de desarrollo del menor, adaptada a la tolerancia durante el proceso de enfermedad. Continuar la lactancia materna cuando corresponda."
  },
  {
    "grupo": "Cuidados pediátricos",
    "titulo": "SEGURIDAD FARMACOLÓGICA PEDIÁTRICA",
    "texto": "Administrar exclusivamente los medicamentos prescritos, utilizando los instrumentos de medición adecuados y respetando las dosis calculadas para las características individuales del menor. Mantener los medicamentos fuera del alcance de los niños."
  },
  {
    "grupo": "Cuidados pediátricos",
    "titulo": "CONTROL DE CRECIMIENTO",
    "texto": "Acudir a los controles médicos programados para evaluar el crecimiento, desarrollo psicomotor, estado nutricional y cumplimiento del esquema de vacunación correspondiente."
  },
  {
    "grupo": "Seguridad durante el tratamiento",
    "titulo": "ANTIBIOTICOTERAPIA",
    "texto": "Cumplir el esquema antibiótico durante el periodo prescrito, respetando la dosis y los intervalos de administración. No utilizar medicamentos sobrantes, compartirlos con otras personas ni modificar la duración del tratamiento sin autorización médica."
  },
  {
    "grupo": "Seguridad durante el tratamiento",
    "titulo": "CONSERVACIÓN DE MEDICAMENTOS",
    "texto": "Mantener los medicamentos en sus envases originales, respetando las condiciones de temperatura, humedad y almacenamiento establecidas por el fabricante. Verificar la fecha de caducidad antes de su utilización."
  },
  {
    "grupo": "Seguridad durante el tratamiento",
    "titulo": "CONDUCCIÓN DE VEHÍCULOS",
    "texto": "Evitar conducir vehículos, operar maquinaria pesada o realizar actividades de riesgo mientras existan síntomas o efectos farmacológicos que puedan comprometer el estado de alerta, coordinación o capacidad de reacción."
  },
  {
    "grupo": "Seguridad durante el tratamiento",
    "titulo": "INTERACCIONES FARMACOLÓGICAS",
    "texto": "Informar al profesional tratante sobre todos los medicamentos, suplementos y productos naturales utilizados habitualmente, con la finalidad de identificar posibles interacciones, duplicidades terapéuticas o contraindicaciones."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "SIGNOS DE ALARMA GENERALES",
    "texto": "Acudir inmediatamente al servicio de emergencias más cercano ante dificultad respiratoria, dolor torácico intenso, pérdida de conciencia, convulsiones, sangrado incontrolable, dolor intenso de aparición súbita, confusión o deterioro significativo del estado general."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ATENCIÓN DE EMERGENCIAS",
    "texto": "Ante una situación que comprometa la vida o integridad del paciente, mantener la calma, solicitar asistencia inmediata mediante el Servicio Integrado de Seguridad ECU 911, proporcionar información clara sobre la emergencia y ubicación del paciente, y seguir las instrucciones del personal de respuesta. No retrasar la solicitud de ayuda."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA RESPIRATORIA",
    "texto": "Acudir inmediatamente a emergencias ante dificultad respiratoria significativa, sensación de asfixia, coloración azulada de labios o extremidades, dolor torácico, alteración del estado de conciencia o deterioro respiratorio progresivo."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA CARDIOVASCULAR",
    "texto": "Solicitar atención de emergencia ante dolor u opresión torácica, dificultad respiratoria de aparición súbita, pérdida de conciencia, palpitaciones acompañadas de mareo intenso o sudoración profusa de aparición inesperada."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA NEUROLÓGICA",
    "texto": "Solicitar atención de emergencia inmediata ante pérdida súbita de fuerza o sensibilidad, desviación facial, dificultad para hablar, alteraciones repentinas de la visión, convulsiones, pérdida de conciencia o cefalea súbita de intensidad severa."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA GASTROINTESTINAL",
    "texto": "Solicitar valoración urgente ante dolor abdominal intenso o progresivo, vómitos que impidan la hidratación, presencia de sangre en vómitos o deposiciones, distensión abdominal importante o signos de deshidratación significativa."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA URINARIA",
    "texto": "Solicitar valoración médica urgente ante fiebre acompañada de dolor lumbar o en los costados, imposibilidad para orinar, disminución importante de la producción urinaria, vómitos persistentes o deterioro del estado general."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA ALÉRGICA",
    "texto": "Solicitar atención de emergencia inmediata ante inflamación de labios, lengua o garganta, dificultad respiratoria, desmayo o reacción alérgica de rápida progresión. Utilizar adrenalina autoinyectable si previamente ha sido prescrita, conforme al plan de actuación establecido."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA PEDIÁTRICA",
    "texto": "Acudir inmediatamente a emergencias ante dificultad respiratoria, imposibilidad para despertar al menor, convulsiones, rechazo persistente de líquidos, disminución significativa de la micción o deterioro importante del estado general. En menores de tres meses, una temperatura de 38 °C o superior requiere valoración médica inmediata."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA OBSTÉTRICA",
    "texto": "Solicitar valoración obstétrica inmediata ante sangrado vaginal, pérdida de líquido amniótico, dolor abdominal intenso, cefalea persistente de intensidad severa, alteraciones visuales, dificultad respiratoria o disminución de los movimientos fetales habituales."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "ALARMA POR DENGUE",
    "texto": "Acudir inmediatamente a un establecimiento sanitario ante dolor abdominal intenso, vómitos persistentes, sangrado, debilidad marcada, alteraciones del estado de conciencia o dificultad respiratoria, incluso si la temperatura corporal ha regresado a valores normales."
  },
  {
    "grupo": "Signos de alarma y atención de emergencias",
    "titulo": "REEVALUACIÓN PRIORITARIA",
    "texto": "Solicitar una nueva valoración médica si los síntomas persisten más allá del periodo de recuperación esperado, reaparecen después de una mejoría inicial o presentan una evolución desfavorable a pesar del tratamiento indicado."
  }
];
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function search(query,group=''){const terms=norm(query).split(/\s+/).filter(Boolean);return items.filter(x=>(!group||x.grupo===group)&&terms.every(t=>norm(x.titulo+' '+x.grupo+' '+x.texto).includes(t))).sort((a,b)=>{const score=x=>terms.reduce((n,t)=>n+(norm(x.titulo).includes(t)?2:0),0);return score(b)-score(a)})}
function append(current,item){const block=item.titulo+': '+item.texto;return String(current||'').includes(block)?String(current||''):[String(current||'').trim(),block].filter(Boolean).join('\n\n')}
const api={items,groups:[...new Set(items.map(x=>x.grupo))],search,append};if(typeof module!=='undefined'&&module.exports)module.exports=api;global.CondorRecommendations=api;
})(typeof window!=='undefined'?window:globalThis);
